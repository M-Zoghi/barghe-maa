#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod api;
mod config;
mod jalali;
mod models;
mod storage;
mod updater;

use std::collections::HashMap;
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, State, WindowEvent};

use crate::api::{ApiError, FetchResult, JwtInfo};
use crate::config::{AppConfig, ConfigManager};
use crate::jalali::current_date_info;
use crate::models::{Bill, BlackoutView};
use crate::storage::HistoryStore;
use crate::updater::UpdateInfo;

struct AppState {
    config: Mutex<ConfigManager>,
    history: Mutex<HistoryStore>,
    cache: Mutex<HashMap<String, FetchResult>>,
}

#[derive(Serialize)]
struct TodayInfo {
    weekday: String,
    jalali: String,
    gregorian: String,
}

#[derive(Serialize)]
struct AppBootstrap {
    version: String,
    config: AppConfig,
    has_credentials: bool,
    today: TodayInfo,
    jwt_info: JwtInfo,
}

#[derive(Serialize)]
struct BillDataView {
    current: Vec<BlackoutView>,
    planned: Vec<BlackoutView>,
    history: Vec<BlackoutView>,
}

#[derive(Serialize)]
struct RefreshResponse {
    bills: Vec<Bill>,
    by_bill: HashMap<String, BillDataView>,
    errors: Vec<String>,
    token_expired: bool,
}

fn default_icon_style() -> String {
    "colored".to_string()
}

#[derive(Deserialize)]
struct SettingsUpdate {
    auto_check_interval: u64,
    refresh_on_startup: bool,
    refresh_on_focus: bool,
    refresh_on_reconnect: bool,
    notification_reminders: Vec<u64>,
    notifications_muted: bool,
    start_minimized: bool,
    tray_balloon: bool,
    prediction_history_limit: u64,
    logging_enabled: bool,
    per_bill_reminders: HashMap<String, Vec<u64>>,
    github_repo: String,
    language: String,
    theme: String,
    #[serde(default = "default_icon_style")]
    icon_style: String,
    auto_check_updates: bool,
    persian_digits: bool,
    close_to_tray: bool,
}

#[tauri::command]
fn get_today_info() -> TodayInfo {
    let (weekday, jalali, gregorian) = current_date_info();
    TodayInfo {
        weekday,
        jalali,
        gregorian,
    }
}

#[tauri::command]
fn get_app_state(state: State<AppState>) -> Result<AppBootstrap, String> {
    let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
    let jwt_info = api::decode_jwt_expiration(&cfg_mgr.config.bearer_token);
    Ok(AppBootstrap {
        version: env!("CARGO_PKG_VERSION").to_string(),
        config: cfg_mgr.config.clone(),
        has_credentials: cfg_mgr.has_credentials(),
        today: get_today_info(),
        jwt_info,
    })
}

#[tauri::command]
async fn send_otp(mobile: String) -> Result<(), String> {
    api::send_otp_code(mobile.trim()).await
}

#[tauri::command]
async fn verify_otp(mobile: String, code: String, state: State<'_, AppState>) -> Result<AppBootstrap, String> {
    let mobile_trimmed = mobile.trim().to_string();
    let token = api::verify_otp_code(&mobile_trimmed, code.trim()).await?;
    let bills = api::get_bills(&token).await?;

    {
        let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        cfg_mgr.config.bearer_token = token;
        cfg_mgr.config.mobile_number = mobile_trimmed;
        if !bills.is_empty() {
            cfg_mgr.config.bills = bills;
        }
        cfg_mgr.save()?;
    }

    get_app_state(state)
}

#[tauri::command]
fn save_manual_credentials(
    token: String,
    bills: Vec<Bill>,
    mobile: String,
    state: State<AppState>,
) -> Result<AppBootstrap, String> {
    {
        let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        cfg_mgr.config.bearer_token = token.trim().to_string();
        cfg_mgr.config.bills = bills;
        cfg_mgr.config.mobile_number = mobile.trim().to_string();
        cfg_mgr.save()?;
    }
    get_app_state(state)
}

#[tauri::command]
async fn refresh_all(state: State<'_, AppState>) -> Result<RefreshResponse, String> {
    let (bills, token, log_on) = {
        let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        (
            cfg_mgr.config.bills.clone(),
            cfg_mgr.config.bearer_token.clone(),
            cfg_mgr.config.logging_enabled,
        )
    };

    if token.is_empty() {
        return Err("No bearer token configured".into());
    }
    append_log(log_on, &format!("Starting refresh for {} bill(s)", bills.len()));

    let mut new_cache: HashMap<String, FetchResult> = HashMap::new();
    let mut errors = Vec::new();
    let mut token_expired = false;
    let mut all_fetched = Vec::new();

    for bill in &bills {
        match api::fetch_blackouts(&bill.bill_id, &token).await {
            Ok(res) => {
                all_fetched.extend(res.current.clone());
                all_fetched.extend(res.planned.clone());
                new_cache.insert(bill.bill_id.clone(), res);
            }
            Err(ApiError::TokenExpired) => {
                token_expired = true;
                break;
            }
            Err(ApiError::Message(m)) => {
                errors.push(format!("{}: {}", bill.display_label(), m));
            }
        }
    }

    // Learn missing bill addresses from fetched blackouts and merge into history.
    let updated_bills = {
        let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        let mut changed = false;
        for bill in &mut cfg_mgr.config.bills {
            if bill.address.trim().is_empty() {
                if let Some(res) = new_cache.get(&bill.bill_id) {
                    if let Some(addr) = res
                        .current
                        .iter()
                        .chain(res.planned.iter())
                        .map(|b| b.address.trim())
                        .find(|a| !a.is_empty())
                    {
                        bill.address = addr.to_string();
                        changed = true;
                    }
                }
            }
        }
        if changed {
            let _ = cfg_mgr.save();
        }
        cfg_mgr.config.bills.clone()
    };

    {
        let mut hist = state.history.lock().map_err(|e| e.to_string())?;
        hist.merge(&all_fetched);
    }
    {
        let mut cache = state.cache.lock().map_err(|e| e.to_string())?;
        for (k, v) in new_cache {
            cache.insert(k, v);
        }
    }

    let by_bill = build_views(&updated_bills, &state)?;
    Ok(RefreshResponse {
        bills: updated_bills,
        by_bill,
        errors,
        token_expired,
    })
}

#[tauri::command]
fn get_cached_views(state: State<AppState>) -> Result<HashMap<String, BillDataView>, String> {
    let bills = {
        let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        cfg_mgr.config.bills.clone()
    };
    build_views(&bills, &state)
}

fn build_views(bills: &[Bill], state: &State<AppState>) -> Result<HashMap<String, BillDataView>, String> {
    let cache = state.cache.lock().map_err(|e| e.to_string())?;
    let hist = state.history.lock().map_err(|e| e.to_string())?;

    let mut out = HashMap::new();
    let mut all_current = Vec::new();
    let mut all_planned = Vec::new();

    for b in bills {
        let (cur, pln) = if let Some(res) = cache.get(&b.bill_id) {
            (
                res.current.iter().map(|x| x.to_view()).collect::<Vec<_>>(),
                res.planned.iter().map(|x| x.to_view()).collect::<Vec<_>>(),
            )
        } else {
            (Vec::new(), Vec::new())
        };
        all_current.extend(cur.clone());
        all_planned.extend(pln.clone());

        let h_views = hist
            .entries_for_bill(&b.bill_id, bills)
            .into_iter()
            .map(|x| x.to_view())
            .collect();

        out.insert(
            b.bill_id.clone(),
            BillDataView {
                current: cur,
                planned: pln,
                history: h_views,
            },
        );
    }

    let all_hist = hist
        .entries_for_bill("__all__", bills)
        .into_iter()
        .map(|x| x.to_view())
        .collect();
    out.insert(
        "__all__".into(),
        BillDataView {
            current: all_current,
            planned: all_planned,
            history: all_hist,
        },
    );

    let others_hist = hist
        .entries_for_bill("__others__", bills)
        .into_iter()
        .map(|x| x.to_view())
        .collect();
    out.insert(
        "__others__".into(),
        BillDataView {
            current: Vec::new(),
            planned: Vec::new(),
            history: others_hist,
        },
    );

    Ok(out)
}

#[tauri::command]
async fn get_power_bill_data(bill_id: String, state: State<'_, AppState>) -> Result<Value, String> {
    let (mobile, token) = {
        let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        (
            cfg_mgr.config.mobile_number.clone(),
            cfg_mgr.config.bearer_token.clone(),
        )
    };
    api::get_power_bill_data(&bill_id, &mobile, &token)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn add_bill(bill_id: String, label: String, state: State<'_, AppState>) -> Result<Vec<Bill>, String> {
    let (mobile, token) = {
        let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        (
            cfg_mgr.config.mobile_number.clone(),
            cfg_mgr.config.bearer_token.clone(),
        )
    };
    let preview = api::get_power_bill_data(bill_id.trim(), &mobile, &token)
        .await
        .ok();
    let saapa_id = api::add_bill_api(bill_id.trim(), label.trim(), &token)
        .await
        .map_err(|e| e.to_string())?;

    let address = preview
        .as_ref()
        .and_then(|v| v.get("address").and_then(|a| a.as_str()))
        .unwrap_or("")
        .to_string();
    let city = preview
        .as_ref()
        .and_then(|v| v.get("co_code_title").and_then(|c| c.as_str()))
        .unwrap_or("")
        .to_string();

    let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
    cfg_mgr.config.bills.push(Bill {
        bill_id: bill_id.trim().to_string(),
        label: label.trim().to_string(),
        city,
        address,
        saapa_id: Some(saapa_id),
    });
    cfg_mgr.save()?;
    Ok(cfg_mgr.config.bills.clone())
}

#[tauri::command]
async fn remove_bill(bill_id: String, state: State<'_, AppState>) -> Result<Vec<Bill>, String> {
    let (saapa_id, token) = {
        let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        let sid = cfg_mgr
            .config
            .bills
            .iter()
            .find(|b| b.bill_id == bill_id)
            .and_then(|b| b.saapa_id);
        (sid, cfg_mgr.config.bearer_token.clone())
    };
    if let Some(sid) = saapa_id {
        let _ = api::remove_bill_api(sid, &token).await;
    }
    let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
    cfg_mgr.config.bills.retain(|b| b.bill_id != bill_id);
    cfg_mgr.config.per_bill_reminders.remove(&bill_id);
    cfg_mgr.save()?;
    Ok(cfg_mgr.config.bills.clone())
}

#[tauri::command]
fn save_settings(settings: SettingsUpdate, state: State<AppState>) -> Result<AppConfig, String> {
    let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
    cfg_mgr.config.auto_check_interval = settings.auto_check_interval.max(1);
    cfg_mgr.config.refresh_on_startup = settings.refresh_on_startup;
    cfg_mgr.config.refresh_on_focus = settings.refresh_on_focus;
    cfg_mgr.config.refresh_on_reconnect = settings.refresh_on_reconnect;
    cfg_mgr.config.notification_reminders = if settings.notification_reminders.is_empty() {
        vec![30]
    } else {
        settings.notification_reminders
    };
    cfg_mgr.config.notifications_muted = settings.notifications_muted;
    cfg_mgr.config.start_minimized = settings.start_minimized;
    cfg_mgr.config.tray_balloon = settings.tray_balloon;
    cfg_mgr.config.prediction_history_limit = settings.prediction_history_limit;
    cfg_mgr.config.logging_enabled = settings.logging_enabled;
    cfg_mgr.config.per_bill_reminders = settings.per_bill_reminders;
    cfg_mgr.config.github_repo = settings.github_repo.trim().to_string();
    cfg_mgr.config.language = if settings.language == "fa" { "fa".into() } else { "en".into() };
    cfg_mgr.config.theme = match settings.theme.as_str() { "dark" => "dark".into(), "light" => "light".into(), _ => "auto".into() };
    cfg_mgr.config.icon_style = if settings.icon_style == "mono" { "mono".into() } else { "colored".into() };
    cfg_mgr.config.auto_check_updates = settings.auto_check_updates;
    cfg_mgr.config.persian_digits = settings.persian_digits;
    cfg_mgr.config.close_to_tray = settings.close_to_tray;
    cfg_mgr.save()?;
    Ok(cfg_mgr.config.clone())
}

#[tauri::command]
async fn sync_bills_from_saapa(state: State<'_, AppState>) -> Result<Vec<Bill>, String> {
    let token = {
        let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        cfg_mgr.config.bearer_token.clone()
    };
    let fetched = api::get_bills(&token).await?;
    let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
    if !fetched.is_empty() {
        cfg_mgr.config.bills = fetched;
        cfg_mgr.save()?;
    }
    Ok(cfg_mgr.config.bills.clone())
}

#[tauri::command]
fn import_history_json(
    raw_json: String,
    bill_id: Option<String>,
    state: State<AppState>,
) -> Result<usize, String> {
    let mut hist = state.history.lock().map_err(|e| e.to_string())?;
    hist.import_json(&raw_json, bill_id.as_deref())
}

#[tauri::command]
fn clear_bill_history(bill_id: String, state: State<AppState>) -> Result<(), String> {
    let mut hist = state.history.lock().map_err(|e| e.to_string())?;
    hist.clear_bill(&bill_id)
}

#[tauri::command]
fn export_ics(
    scope: String,
    bill_id: String,
    reminder_mins: u64,
    state: State<AppState>,
) -> Result<String, String> {
    let bills = {
        let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        cfg_mgr.config.bills.clone()
    };
    let mut entries = Vec::new();
    if scope == "planned" {
        let cache = state.cache.lock().map_err(|e| e.to_string())?;
        for b in &bills {
            if bill_id != "__all__" && b.bill_id != bill_id {
                continue;
            }
            if let Some(res) = cache.get(&b.bill_id) {
                entries.extend(res.planned.clone());
                entries.extend(res.current.clone());
            }
        }
    } else {
        let hist = state.history.lock().map_err(|e| e.to_string())?;
        entries = hist.entries_for_bill(&bill_id, &bills);
    }

    let mut lines = vec![
        "BEGIN:VCALENDAR".to_string(),
        "VERSION:2.0".to_string(),
        "PRODID:-//BargheMaa//Blackout Tracker//EN".to_string(),
        "CALSCALE:GREGORIAN".to_string(),
    ];

    for b in entries {
        let Some(start) = jalali::parse_jalali_datetime(&b.outage_date, &b.outage_time) else {
            continue;
        };
        let mut stop = if !b.outage_stop_time.is_empty() {
            jalali::parse_jalali_datetime(&b.outage_date, &b.outage_stop_time)
                .unwrap_or(start + chrono::Duration::hours(2))
        } else {
            start + chrono::Duration::hours(2)
        };
        if stop < start {
            stop += chrono::Duration::days(1);
        }
        use chrono::TimeZone;
        let start_utc = chrono::Local
            .from_local_datetime(&start)
            .single()
            .map(|d| d.with_timezone(&chrono::Utc))
            .unwrap_or_else(|| start.and_utc());
        let stop_utc = chrono::Local
            .from_local_datetime(&stop)
            .single()
            .map(|d| d.with_timezone(&chrono::Utc))
            .unwrap_or_else(|| stop.and_utc());

        lines.push("BEGIN:VEVENT".into());
        lines.push(format!("UID:{}@barghemaa", b.key().replace(['|', ':'], "_")));
        lines.push(format!("DTSTART:{}", start_utc.format("%Y%m%dT%H%M%SZ")));
        lines.push(format!("DTEND:{}", stop_utc.format("%Y%m%dT%H%M%SZ")));
        let summary = if b.reason_outage.is_empty() {
            "Power Blackout".to_string()
        } else {
            format!("Power Blackout: {}", b.reason_outage)
        };
        lines.push(format!("SUMMARY:{summary}"));
        if !b.address.is_empty() {
            lines.push(format!("LOCATION:{}", b.address));
        }
        if reminder_mins > 0 {
            lines.push("BEGIN:VALARM".into());
            lines.push("ACTION:DISPLAY".into());
            lines.push(format!("TRIGGER:-PT{reminder_mins}M"));
            lines.push("DESCRIPTION:Power Blackout Reminder".into());
            lines.push("END:VALARM".into());
        }
        lines.push("END:VEVENT".into());
    }

    lines.push("END:VCALENDAR".into());
    Ok(lines.join("\r\n"))
}

#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x08000000;

fn run_reg_hidden(args: &[&str]) -> std::io::Result<std::process::Output> {
    use std::os::windows::process::CommandExt;
    let mut cmd = std::process::Command::new("reg");
    cmd.args(args);
    #[cfg(target_os = "windows")]
    cmd.creation_flags(CREATE_NO_WINDOW);
    cmd.output()
}

#[tauri::command]
fn get_windows_startup() -> bool {
    let Ok(exe) = std::env::current_exe() else {
        return false;
    };
    let exe_str = exe.to_string_lossy().to_lowercase();
    let Ok(out) = run_reg_hidden(&[
        "query",
        r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run",
        "/v",
        "BargheMaa",
    ]) else {
        return false;
    };
    if !out.status.success() {
        return false;
    }
    let stdout = String::from_utf8_lossy(&out.stdout).to_lowercase();
    stdout.contains(&exe_str)
}

#[tauri::command]
fn set_windows_startup(enabled: bool, state: State<AppState>) -> Result<(), String> {
    if enabled {
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        let start_min = state
            .config
            .lock()
            .map(|c| c.config.start_minimized)
            .unwrap_or(false);
        let val = if start_min {
            format!("\"{}\" -s", exe.display())
        } else {
            format!("\"{}\"", exe.display())
        };
        let out = run_reg_hidden(&[
            "add",
            r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run",
            "/v",
            "BargheMaa",
            "/t",
            "REG_SZ",
            "/d",
            &val,
            "/f",
        ])
        .map_err(|e| e.to_string())?;
        if !out.status.success() {
            return Err("Failed to write Windows startup registry key".into());
        }
    } else {
        let _ = run_reg_hidden(&[
            "delete",
            r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run",
            "/v",
            "BargheMaa",
            "/f",
        ]);
    }
    Ok(())
}

fn log_dir() -> std::path::PathBuf {
    let base = dirs::data_local_dir().unwrap_or_else(|| std::path::PathBuf::from("."));
    base.join("BargheMaa").join("logs")
}

fn append_log(enabled: bool, msg: &str) {
    if !enabled {
        return;
    }
    let dir = log_dir();
    let _ = std::fs::create_dir_all(&dir);
    let path = dir.join("barghemaa.log");
    let ts = chrono::Local::now().format("%Y-%m-%d %H:%M:%S");
    if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(path) {
        use std::io::Write;
        let _ = writeln!(f, "[{ts}] {msg}");
    }
}

#[tauri::command]
fn get_logs() -> Result<String, String> {
    let path = log_dir().join("barghemaa.log");
    if !path.exists() {
        return Ok(String::new());
    }
    std::fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[tauri::command]
fn clear_logs() -> Result<(), String> {
    let path = log_dir().join("barghemaa.log");
    if path.exists() {
        std::fs::write(&path, "").map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn update_bill_label(bill_id: String, label: String, state: State<AppState>) -> Result<Vec<Bill>, String> {
    let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
    if let Some(b) = cfg_mgr.config.bills.iter_mut().find(|b| b.bill_id == bill_id) {
        b.label = label.trim().to_string();
    }
    cfg_mgr.save()?;
    Ok(cfg_mgr.config.bills.clone())
}

#[tauri::command]
fn reorder_bills(bill_ids: Vec<String>, state: State<AppState>) -> Result<Vec<Bill>, String> {
    let mut cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
    let mut reordered = Vec::with_capacity(cfg_mgr.config.bills.len());
    for id in &bill_ids {
        if let Some(b) = cfg_mgr.config.bills.iter().find(|b| &b.bill_id == id) {
            reordered.push(b.clone());
        }
    }
    for b in &cfg_mgr.config.bills {
        if !reordered.iter().any(|x| x.bill_id == b.bill_id) {
            reordered.push(b.clone());
        }
    }
    cfg_mgr.config.bills = reordered;
    cfg_mgr.save()?;
    Ok(cfg_mgr.config.bills.clone())
}

#[tauri::command]
fn set_tray_tooltip(text: String, app: AppHandle) {
    if let Some(tray) = app.tray_by_id("main-tray") {
        let _ = tray.set_tooltip(Some(&text));
    }
}

#[tauri::command]
fn test_notification() {
    send_notification(
        "Barghe Maa Test".into(),
        "Notifications are working!".into(),
    );
}

#[tauri::command]
fn export_history_json(bill_id: Option<String>, state: State<AppState>) -> Result<String, String> {
    let bills = {
        let cfg_mgr = state.config.lock().map_err(|e| e.to_string())?;
        cfg_mgr.config.bills.clone()
    };
    let hist = state.history.lock().map_err(|e| e.to_string())?;
    hist.export_json(bill_id.as_deref(), &bills)
}

#[tauri::command]
fn clear_history(state: State<AppState>) -> Result<(), String> {
    let mut hist = state.history.lock().map_err(|e| e.to_string())?;
    hist.clear_all()
}

const APP_AUMID: &str = "com.barghemaa.app";

const EMBEDDED_ICON: &[u8] = include_bytes!("../icons/icon.ico");

fn ensure_aumid_registered() {
    static ONCE: std::sync::Once = std::sync::Once::new();
    ONCE.call_once(|| {
        let key = format!(r"HKCU\Software\Classes\AppUserModelId\{APP_AUMID}");
        let _ = run_reg_hidden(&["add", &key, "/v", "DisplayName", "/t", "REG_SZ", "/d", "Barghe Maa", "/f"]);

        let icon_dir = crate::config::app_data_dir();
        let _ = std::fs::create_dir_all(&icon_dir);
        let icon_path = icon_dir.join("icon.ico");
        if std::fs::write(&icon_path, EMBEDDED_ICON).is_ok() {
            let icon_str = icon_path.to_string_lossy().to_string();
            let _ = run_reg_hidden(&["add", &key, "/v", "IconUri", "/t", "REG_SZ", "/d", &icon_str, "/f"]);
        }
    });
}

#[tauri::command]
fn send_notification(title: String, body: String) {
    ensure_aumid_registered();
    if winrt_notification::Toast::new(APP_AUMID)
        .title(&title)
        .text1(&body)
        .show()
        .is_err()
    {
        let _ = winrt_notification::Toast::new(winrt_notification::Toast::POWERSHELL_APP_ID)
            .title(&title)
            .text1(&body)
            .show();
    }
}

#[tauri::command]
async fn check_updates() -> Result<UpdateInfo, String> {
    updater::check_for_updates("M-Zoghi/barghe-maa", env!("CARGO_PKG_VERSION")).await
}

#[tauri::command]
async fn apply_update(download_url: String, asset_name: String, app: AppHandle) -> Result<(), String> {
    updater::download_and_apply_update(&download_url, &asset_name, &app).await?;
    app.exit(0);
    Ok(())
}

#[tauri::command]
fn open_external_url(url: String) -> Result<(), String> {
    open::that(url).map_err(|e| e.to_string())
}

fn main() {
    let config_mgr = ConfigManager::load();
    let start_minimized = config_mgr.config.start_minimized
        || std::env::args().any(|a| a == "-s" || a == "--minimized");
    let history = HistoryStore::load();

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(win) = app.get_webview_window("main") {
                let _ = win.show();
                let _ = win.unminimize();
                let _ = win.set_focus();
            }
        }))
        .manage(AppState {
            config: Mutex::new(config_mgr),
            history: Mutex::new(history),
            cache: Mutex::new(HashMap::new()),
        })
        .setup(move |app| {
            let is_fa_tray = app
                .state::<AppState>()
                .config
                .lock()
                .map(|c| c.config.language == "fa")
                .unwrap_or(false);
            let show_label = if is_fa_tray { "نمایش برق ما" } else { "Show BargheMaa" };
            let quit_label = if is_fa_tray { "خروج" } else { "Quit" };
            let show_item = MenuItem::with_id(app, "show", show_label, true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", quit_label, true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

            let mut tray_builder = TrayIconBuilder::with_id("main-tray")
                .menu(&menu)
                .tooltip("Barghe Maa")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.unminimize();
                            let _ = win.set_focus();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.show();
                            let _ = win.unminimize();
                            let _ = win.set_focus();
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
                if let Some(win) = app.get_webview_window("main") {
                    let _ = win.set_icon(icon.clone());
                }
            }
            let _tray = tray_builder.build(app)?;

            if start_minimized {
                if let Some(win) = app.get_webview_window("main") {
                    let _ = win.hide();
                }
                let (show_balloon, is_fa) = app
                    .state::<AppState>()
                    .config
                    .lock()
                    .map(|c| (c.config.tray_balloon, c.config.language == "fa"))
                    .unwrap_or((false, false));
                if show_balloon {
                    let title = if is_fa { "برق ما" } else { "Barghe Maa" };
                    let body = if is_fa {
                        "برنامه در سینی سیستم (System Tray) در حال اجراست."
                    } else {
                        "Running in the system tray."
                    };
                    send_notification(title.into(), body.into());
                }
            }

            // Background thread for pre-blackout notifications (works even when hidden in tray).
            let app_handle = app.handle().clone();
            std::thread::spawn(move || {
                use std::collections::HashSet;
                use chrono::TimeZone;
                let mut fired: HashSet<String> = HashSet::new();
                loop {
                    std::thread::sleep(std::time::Duration::from_secs(15));
                    let state = app_handle.state::<AppState>();
                    let (muted, global_rems, per_bill, is_fa) = {
                        let Ok(cfg_mgr) = state.config.lock() else { continue };
                        (
                            cfg_mgr.config.notifications_muted,
                            cfg_mgr.config.notification_reminders.clone(),
                            cfg_mgr.config.per_bill_reminders.clone(),
                            cfg_mgr.config.language == "fa",
                        )
                    };
                    if muted {
                        continue;
                    }
                    let entries: Vec<crate::models::Blackout> = {
                        let Ok(cache) = state.cache.lock() else { continue };
                        cache
                            .values()
                            .flat_map(|r| r.planned.iter().chain(r.current.iter()).cloned())
                            .collect()
                    };
                    let now_ts = chrono::Local::now().timestamp();
                    for b in entries {
                        let Some(naive) = jalali::parse_jalali_datetime(&b.outage_date, &b.outage_time) else {
                            continue;
                        };
                        let Some(dt) = chrono::Local.from_local_datetime(&naive).single() else {
                            continue;
                        };
                        let rem_secs = dt.timestamp() - now_ts;
                        if rem_secs < -60 {
                            continue;
                        }
                        let rems = per_bill.get(&b.bill_id).unwrap_or(&global_rems);
                        for &mins in rems {
                            let window_secs = (mins as i64) * 60;
                            if rem_secs > 0 && rem_secs <= window_secs {
                                let key = format!("{}|{}", b.key(), mins);
                                if fired.insert(key) {
                                    let approx_mins = ((rem_secs + 30) / 60).max(1);
                                    let title = if is_fa { "هشدار برق ما" } else { "Barghe Maa Alert" };
                                    let body = if is_fa {
                                        format!("قطعی برق تا {approx_mins} دقیقه دیگر!")
                                    } else {
                                        format!("Blackout in {approx_mins} minutes!")
                                    };
                                    send_notification(title.into(), body);
                                }
                            }
                        }
                        if rem_secs <= 0 && rem_secs >= -60 {
                            let key = format!("{}|now", b.key());
                            if fired.insert(key) {
                                let title = if is_fa { "هشدار برق ما" } else { "Barghe Maa Alert" };
                                let body = if is_fa { "قطعی برق هم‌اکنون شروع شد!" } else { "Blackout is starting now!" };
                                send_notification(title.into(), body.into());
                            }
                        }
                    }
                }
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                let hide_to_tray = window
                    .app_handle()
                    .state::<AppState>()
                    .config
                    .lock()
                    .map(|c| c.config.close_to_tray)
                    .unwrap_or(true);
                if hide_to_tray {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            get_today_info,
            get_app_state,
            send_otp,
            verify_otp,
            save_manual_credentials,
            refresh_all,
            get_cached_views,
            get_power_bill_data,
            add_bill,
            remove_bill,
            save_settings,
            export_history_json,
            import_history_json,
            clear_history,
            clear_bill_history,
            export_ics,
            sync_bills_from_saapa,
            update_bill_label,
            reorder_bills,
            get_logs,
            clear_logs,
            get_windows_startup,
            set_windows_startup,
            set_tray_tooltip,
            test_notification,
            send_notification,
            check_updates,
            apply_update,
            open_external_url,
        ])
        .run(tauri::generate_context!())
        .expect("error while running BargheMaa");
}
