use std::fs;
use std::io::Write;
use std::process::Command;
use std::time::Duration;

use reqwest::header::{ACCEPT, USER_AGENT};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use tauri::{AppHandle, Emitter};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateInfo {
    pub available: bool,
    pub current_version: String,
    pub latest_version: String,
    pub release_notes: String,
    pub html_url: String,
    pub download_url: Option<String>,
    pub asset_name: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct UpdateProgress {
    pub downloaded: u64,
    pub total: u64,
    pub percent: u8,
}

fn parse_semver(v: &str) -> (u64, u64, u64) {
    let clean = v.trim().trim_start_matches(['v', 'V']);
    let mut parts = clean.split(['.', '-', '+']);
    let major = parts.next().and_then(|p| p.parse().ok()).unwrap_or(0);
    let minor = parts.next().and_then(|p| p.parse().ok()).unwrap_or(0);
    let patch = parts.next().and_then(|p| p.parse().ok()).unwrap_or(0);
    (major, minor, patch)
}

pub async fn check_for_updates(github_repo: &str, current_version: &str) -> Result<UpdateInfo, String> {
    let repo = github_repo.trim().trim_matches('/');
    if repo.is_empty() || !repo.contains('/') {
        return Err("GitHub repository must be set as 'owner/repo' (e.g. username/BargheMaa).".into());
    }

    let url = format!("https://api.github.com/repos/{repo}/releases/latest");
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(12))
        .build()
        .map_err(|e| format!("HTTP client error: {e}"))?;

    let resp = client
        .get(&url)
        .header(USER_AGENT, "BargheMaa-Updater")
        .header(ACCEPT, "application/vnd.github+json")
        .send()
        .await
        .map_err(|e| format!("Failed to reach GitHub: {e}"))?;

    if resp.status().as_u16() == 404 {
        return Err("No releases found for this GitHub repository yet.".into());
    }
    if !resp.status().is_success() {
        return Err(format!("GitHub API returned HTTP {}", resp.status()));
    }

    let body: Value = resp
        .json()
        .await
        .map_err(|e| format!("Invalid JSON from GitHub: {e}"))?;

    let tag = body
        .get("tag_name")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_string();
    let html_url = body
        .get("html_url")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_string();
    let release_notes = body
        .get("body")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_string();

    let mut download_url = None;
    let mut asset_name = None;
    if let Some(assets) = body.get("assets").and_then(|a| a.as_array()) {
        for ext in [".exe", ".zip"] {
            if let Some(found) = assets.iter().find(|a| {
                a.get("name")
                    .and_then(|n| n.as_str())
                    .map(|n| n.to_lowercase().ends_with(ext))
                    .unwrap_or(false)
            }) {
                download_url = found
                    .get("browser_download_url")
                    .and_then(|u| u.as_str())
                    .map(String::from);
                asset_name = found.get("name").and_then(|n| n.as_str()).map(String::from);
                break;
            }
        }
    }

    let available = parse_semver(&tag) > parse_semver(current_version);
    Ok(UpdateInfo {
        available,
        current_version: current_version.to_string(),
        latest_version: tag,
        release_notes,
        html_url,
        download_url,
        asset_name,
    })
}

pub async fn download_and_apply_update(
    download_url: &str,
    asset_name: &str,
    app: &AppHandle,
) -> Result<(), String> {
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(180))
        .build()
        .map_err(|e| format!("HTTP client error: {e}"))?;

    let mut resp = client
        .get(download_url)
        .header(USER_AGENT, "BargheMaa-Updater")
        .send()
        .await
        .map_err(|e| format!("Download failed: {e}"))?;

    if !resp.status().is_success() {
        return Err(format!("Download failed with HTTP {}", resp.status()));
    }

    let total = resp.content_length().unwrap_or(0);
    let temp_dir = std::env::temp_dir().join("BargheMaaUpdate");
    fs::create_dir_all(&temp_dir).map_err(|e| format!("Temp dir error: {e}"))?;
    let downloaded_path = temp_dir.join(asset_name);
    let mut file = fs::File::create(&downloaded_path)
        .map_err(|e| format!("Failed creating update file: {e}"))?;

    let mut downloaded: u64 = 0;
    let mut last_pct: u8 = 255;
    while let Some(chunk) = resp
        .chunk()
        .await
        .map_err(|e| format!("Download stream error: {e}"))?
    {
        file.write_all(&chunk)
            .map_err(|e| format!("Failed writing update: {e}"))?;
        downloaded += chunk.len() as u64;
        let pct = if total > 0 {
            ((downloaded.saturating_mul(100)) / total).min(100) as u8
        } else {
            0
        };
        if pct != last_pct {
            last_pct = pct;
            let _ = app.emit(
                "update-progress",
                UpdateProgress {
                    downloaded,
                    total,
                    percent: pct,
                },
            );
        }
    }
    file.flush().map_err(|e| format!("Flush error: {e}"))?;
    drop(file);

    if downloaded < 100_000 {
        return Err("Downloaded update file is unexpectedly small; aborting.".into());
    }

    let current_exe = std::env::current_exe().map_err(|e| format!("current_exe error: {e}"))?;
    let exe_dir = current_exe
        .parent()
        .ok_or_else(|| "Invalid current_exe parent".to_string())?;
    let pid = std::process::id();

    let script_path = temp_dir.join("apply_update.bat");
    let lower = asset_name.to_lowercase();
    let script = if lower.ends_with(".exe") {
        format!(
            "@echo off\r\n\
            :waitloop\r\n\
            tasklist /FI \"PID eq {pid}\" 2>NUL | find /I \"{pid}\" >NUL\r\n\
            if not errorlevel 1 (\r\n\
                timeout /t 1 /nobreak >NUL\r\n\
                goto waitloop\r\n\
            )\r\n\
            timeout /t 1 /nobreak >NUL\r\n\
            set /a tries=0\r\n\
            :copyloop\r\n\
            set /a tries+=1\r\n\
            if exist \"{dst}.old\" del /F /Q \"{dst}.old\" >NUL 2>&1\r\n\
            move /Y \"{dst}\" \"{dst}.old\" >NUL 2>&1\r\n\
            copy /Y \"{src}\" \"{dst}\" >NUL 2>&1\r\n\
            if errorlevel 1 (\r\n\
                if %tries% LSS 15 (\r\n\
                    timeout /t 1 /nobreak >NUL\r\n\
                    goto copyloop\r\n\
                )\r\n\
            )\r\n\
            if exist \"{dst}.old\" del /F /Q \"{dst}.old\" >NUL 2>&1\r\n\
            start \"\" \"{dst}\"\r\n\
            del \"%~f0\"\r\n",
            pid = pid,
            src = downloaded_path.display(),
            dst = current_exe.display(),
        )
    } else if lower.ends_with(".zip") {
        format!(
            "@echo off\r\n\
            :waitloop\r\n\
            tasklist /FI \"PID eq {pid}\" 2>NUL | find /I \"{pid}\" >NUL\r\n\
            if not errorlevel 1 (\r\n\
                timeout /t 1 /nobreak >NUL\r\n\
                goto waitloop\r\n\
            )\r\n\
            timeout /t 1 /nobreak >NUL\r\n\
            powershell -NoProfile -Command \"Expand-Archive -Path '{src}' -DestinationPath '{dir}' -Force\"\r\n\
            start \"\" \"{dst}\"\r\n\
            del \"%~f0\"\r\n",
            pid = pid,
            src = downloaded_path.display(),
            dir = exe_dir.display(),
            dst = current_exe.display(),
        )
    } else {
        return Err("Unsupported update asset type (expected .exe or .zip).".into());
    };

    fs::write(&script_path, script).map_err(|e| format!("Failed creating updater script: {e}"))?;

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        Command::new("cmd")
            .args(["/C", script_path.to_str().unwrap_or("")])
            .creation_flags(0x08000000)
            .spawn()
            .map_err(|e| format!("Failed launching updater: {e}"))?;
    }
    #[cfg(not(target_os = "windows"))]
    Command::new("cmd")
        .args(["/C", script_path.to_str().unwrap_or("")])
        .spawn()
        .map_err(|e| format!("Failed launching updater: {e}"))?;

    Ok(())
}