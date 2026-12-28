use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;

use serde::{Deserialize, Serialize};

use crate::models::Bill;

const APP_DIR_NAME: &str = "BargheMaa";
const CONFIG_FILE_NAME: &str = "BargheMaaConfig.ini";
const KEYRING_SERVICE: &str = "BargheMaa.token";
const KEYRING_USER: &str = "token";

pub fn app_data_dir() -> PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| PathBuf::from("."));
    base.join(APP_DIR_NAME)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppConfig {
    pub bills: Vec<Bill>,
    pub mobile_number: String,
    pub auto_check_interval: u64,
    pub refresh_on_startup: bool,
    pub refresh_on_focus: bool,
    pub refresh_on_reconnect: bool,
    pub notification_reminders: Vec<u64>,
    pub notifications_muted: bool,
    pub start_minimized: bool,
    pub tray_balloon: bool,
    pub prediction_history_limit: u64,
    pub logging_enabled: bool,
    pub per_bill_reminders: HashMap<String, Vec<u64>>,
    pub github_repo: String,
    pub language: String,
    pub theme: String,
    pub icon_style: String,
    pub auto_check_updates: bool,
    pub persian_digits: bool,
    pub close_to_tray: bool,
    #[serde(skip_serializing)]
    pub bearer_token: String,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            bills: Vec::new(),
            mobile_number: String::new(),
            auto_check_interval: 60,
            refresh_on_startup: true,
            refresh_on_focus: false,
            refresh_on_reconnect: true,
            notification_reminders: vec![30],
            notifications_muted: false,
            start_minimized: false,
            tray_balloon: true,
            prediction_history_limit: 100,
            logging_enabled: false,
            per_bill_reminders: HashMap::new(),
            github_repo: "M-Zoghi/barghe-maa".to_string(),
            language: "en".to_string(),
            theme: "auto".to_string(),
            icon_style: "colored".to_string(),
            auto_check_updates: true,
            persian_digits: false,
            close_to_tray: true,
            bearer_token: String::new(),
        }
    }
}

pub struct ConfigManager {
    path: PathBuf,
    raw_kv: HashMap<String, String>,
    pub config: AppConfig,
}

impl ConfigManager {
    pub fn load() -> Self {
        let path = app_data_dir().join(CONFIG_FILE_NAME);
        let mut raw_kv = HashMap::new();

        if let Ok(text) = fs::read_to_string(&path) {
            let mut in_section = false;
            for line in text.lines() {
                let trimmed = line.trim();
                if trimmed.is_empty() || trimmed.starts_with('#') || trimmed.starts_with(';') {
                    continue;
                }
                if trimmed.starts_with('[') && trimmed.ends_with(']') {
                    in_section = trimmed.eq_ignore_ascii_case("[BARGHEMAA]");
                    continue;
                }
                if in_section {
                    if let Some((k, v)) = trimmed.split_once('=') {
                        raw_kv.insert(k.trim().to_lowercase(), v.trim().to_string());
                    }
                }
            }
        }

        let mut cfg = AppConfig::default();

        if let Some(v) = raw_kv.get("bills") {
            if let Ok(parsed) = serde_json::from_str::<Vec<Bill>>(v) {
                cfg.bills = parsed;
            }
        } else if let Some(bid) = raw_kv.get("bill_id") {
            if !bid.is_empty() {
                cfg.bills.push(Bill {
                    bill_id: bid.clone(),
                    label: String::new(),
                    city: String::new(),
                    address: String::new(),
                    saapa_id: None,
                });
            }
        }

        if let Some(v) = raw_kv.get("mobile_number") {
            cfg.mobile_number = v.clone();
        }
        if let Some(v) = raw_kv.get("auto_check_interval") {
            if let Ok(n) = v.parse::<u64>() {
                cfg.auto_check_interval = n.max(1);
            }
        }
        if let Some(v) = raw_kv.get("refresh_on_startup") {
            cfg.refresh_on_startup = parse_bool(v, true);
        }
        if let Some(v) = raw_kv.get("refresh_on_focus") {
            cfg.refresh_on_focus = parse_bool(v, false);
        }
        if let Some(v) = raw_kv.get("refresh_on_reconnect") {
            cfg.refresh_on_reconnect = parse_bool(v, true);
        }
        if let Some(v) = raw_kv.get("reminder_times") {
            let parsed: Vec<u64> = v
                .split(',')
                .filter_map(|s| s.trim().parse::<u64>().ok())
                .collect();
            if !parsed.is_empty() {
                cfg.notification_reminders = parsed;
            }
        } else if let Some(v) = raw_kv.get("notification_reminders") {
            if let Ok(list) = serde_json::from_str::<Vec<u64>>(v) {
                if !list.is_empty() {
                    cfg.notification_reminders = list;
                }
            }
        } else if let Some(v) = raw_kv.get("notification_lead_time") {
            if let Ok(n) = v.parse::<u64>() {
                cfg.notification_reminders = vec![n];
            }
        }
        if let Some(v) = raw_kv.get("notifications_muted") {
            cfg.notifications_muted = parse_bool(v, false);
        }
        if let Some(v) = raw_kv.get("start_minimized") {
            cfg.start_minimized = parse_bool(v, false);
        }
        if let Some(v) = raw_kv.get("tray_balloon_startup").or_else(|| raw_kv.get("tray_balloon")) {
            cfg.tray_balloon = parse_bool(v, true);
        }
        if let Some(v) = raw_kv.get("prediction_history_limit") {
            if let Ok(n) = v.parse::<u64>() {
                cfg.prediction_history_limit = n;
            }
        }
        if let Some(v) = raw_kv.get("logging_enabled") {
            cfg.logging_enabled = parse_bool(v, false);
        }
        for (k, v) in &raw_kv {
            if let Some(bid) = k.strip_prefix("reminders_") {
                if v.eq_ignore_ascii_case("none") {
                    cfg.per_bill_reminders.insert(bid.to_string(), Vec::new());
                } else {
                    let times: Vec<u64> = v
                        .split(',')
                        .filter_map(|s| s.trim().parse::<u64>().ok())
                        .collect();
                    cfg.per_bill_reminders.insert(bid.to_string(), times);
                }
            }
        }
        if let Some(v) = raw_kv.get("github_repo") {
            if !v.trim().is_empty() {
                cfg.github_repo = v.clone();
            }
        }
        if let Some(v) = raw_kv.get("theme") {
            let th = v.trim().to_lowercase();
            if th == "dark" || th == "light" || th == "auto" {
                cfg.theme = th;
            }
        }
        if let Some(v) = raw_kv.get("icon_style") {
            let is = v.trim().to_lowercase();
            if is == "mono" || is == "colored" {
                cfg.icon_style = is;
            }
        }
        if let Some(v) = raw_kv.get("close_to_tray") {
            cfg.close_to_tray = parse_bool(v, true);
        }
        if let Some(v) = raw_kv.get("persian_digits") {
            cfg.persian_digits = parse_bool(v, false);
        }
        if let Some(v) = raw_kv.get("auto_check_updates") {
            cfg.auto_check_updates = parse_bool(v, true);
        }
        if let Some(v) = raw_kv.get("language") {
            let l = v.trim().to_lowercase();
            if l == "fa" || l == "en" {
                cfg.language = l;
            }
        }

        // Load token from Windows Credential Manager first, fall back to INI.
        cfg.bearer_token = load_token_from_keyring()
            .filter(|t| !t.is_empty())
            .or_else(|| raw_kv.get("bearer_token").cloned())
            .unwrap_or_default();

        Self {
            path,
            raw_kv,
            config: cfg,
        }
    }

    pub fn save(&mut self) -> Result<(), String> {
        if let Some(parent) = self.path.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("Failed to create config dir: {e}"))?;
        }

        let bills_json = serde_json::to_string(&self.config.bills)
            .map_err(|e| format!("Failed to serialize bills: {e}"))?;
        let reminders_csv: String = self
            .config
            .notification_reminders
            .iter()
            .map(|n| n.to_string())
            .collect::<Vec<_>>()
            .join(",");

        self.raw_kv.insert("bills".into(), bills_json);
        self.raw_kv
            .insert("mobile_number".into(), self.config.mobile_number.clone());
        self.raw_kv.insert(
            "auto_check_interval".into(),
            self.config.auto_check_interval.to_string(),
        );
        self.raw_kv.insert(
            "refresh_on_startup".into(),
            bool_to_ini(self.config.refresh_on_startup),
        );
        self.raw_kv.insert(
            "refresh_on_focus".into(),
            bool_to_ini(self.config.refresh_on_focus),
        );
        self.raw_kv.insert(
            "refresh_on_reconnect".into(),
            bool_to_ini(self.config.refresh_on_reconnect),
        );
        self.raw_kv.insert("reminder_times".into(), reminders_csv);
        self.raw_kv.insert(
            "notifications_muted".into(),
            bool_to_ini(self.config.notifications_muted),
        );
        self.raw_kv.insert(
            "start_minimized".into(),
            bool_to_ini(self.config.start_minimized),
        );
        self.raw_kv.insert(
            "tray_balloon_startup".into(),
            bool_to_ini(self.config.tray_balloon),
        );
        self.raw_kv.insert(
            "prediction_history_limit".into(),
            self.config.prediction_history_limit.to_string(),
        );
        self.raw_kv.insert(
            "logging_enabled".into(),
            bool_to_ini(self.config.logging_enabled),
        );
        self.raw_kv.retain(|k, _| !k.starts_with("reminders_"));
        for (bid, times) in &self.config.per_bill_reminders {
            let val = if times.is_empty() {
                "none".to_string()
            } else {
                times.iter().map(|n| n.to_string()).collect::<Vec<_>>().join(",")
            };
            self.raw_kv.insert(format!("reminders_{bid}"), val);
        }
        self.raw_kv
            .insert("github_repo".into(), self.config.github_repo.clone());
        self.raw_kv
            .insert("language".into(), self.config.language.clone());
        self.raw_kv
            .insert("theme".into(), self.config.theme.clone());
        self.raw_kv
            .insert("icon_style".into(), self.config.icon_style.clone());
        self.raw_kv
            .insert("auto_check_updates".into(), bool_to_ini(self.config.auto_check_updates));
        self.raw_kv
            .insert("persian_digits".into(), bool_to_ini(self.config.persian_digits));
        self.raw_kv
            .insert("close_to_tray".into(), bool_to_ini(self.config.close_to_tray));

        if !self.config.bearer_token.is_empty() {
            if save_token_to_keyring(&self.config.bearer_token) {
                self.raw_kv.insert("bearer_token".into(), String::new());
            } else {
                self.raw_kv
                    .insert("bearer_token".into(), self.config.bearer_token.clone());
            }
        }

        let mut lines = Vec::with_capacity(self.raw_kv.len() + 2);
        lines.push("[BARGHEMAA]".to_string());
        let mut keys: Vec<&String> = self.raw_kv.keys().collect();
        keys.sort();
        for k in keys {
            if let Some(v) = self.raw_kv.get(k) {
                lines.push(format!("{k} = {v}"));
            }
        }
        lines.push(String::new());

        fs::write(&self.path, lines.join("\r\n"))
            .map_err(|e| format!("Failed to write config: {e}"))?;
        Ok(())
    }

    pub fn has_credentials(&self) -> bool {
        !self.config.bills.is_empty() && !self.config.bearer_token.is_empty()
    }
}

fn parse_bool(s: &str, default: bool) -> bool {
    match s.trim().to_lowercase().as_str() {
        "true" | "1" | "yes" | "on" => true,
        "false" | "0" | "no" | "off" => false,
        _ => default,
    }
}

fn bool_to_ini(b: bool) -> String {
    if b { "True".into() } else { "False".into() }
}

fn load_token_from_keyring() -> Option<String> {
    if let Ok(entry) = keyring::Entry::new_with_target(KEYRING_SERVICE, KEYRING_SERVICE, KEYRING_USER) {
        if let Ok(pw) = entry.get_password() {
            if !pw.is_empty() {
                return Some(pw);
            }
        }
    }
    let entry = keyring::Entry::new(KEYRING_SERVICE, KEYRING_USER).ok()?;
    entry.get_password().ok()
}

fn save_token_to_keyring(token: &str) -> bool {
    let saved = keyring::Entry::new_with_target(KEYRING_SERVICE, KEYRING_SERVICE, KEYRING_USER)
        .and_then(|e| e.set_password(token))
        .is_ok();
    if saved && load_token_from_keyring().as_deref() == Some(token) {
        return true;
    }
    let fallback_saved = keyring::Entry::new(KEYRING_SERVICE, KEYRING_USER)
        .and_then(|e| e.set_password(token))
        .is_ok();
    fallback_saved && load_token_from_keyring().as_deref() == Some(token)
}
