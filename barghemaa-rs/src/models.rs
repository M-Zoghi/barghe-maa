use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::jalali::{parse_jalali_datetime, JalaliDate};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct Bill {
    #[serde(default)]
    pub bill_id: String,
    #[serde(default)]
    pub label: String,
    #[serde(default)]
    pub city: String,
    #[serde(default)]
    pub address: String,
    #[serde(default)]
    pub saapa_id: Option<i64>,
}

impl Bill {
    pub fn from_api(raw: &Value) -> Option<Self> {
        let bill_id = raw
            .get("bill_identifier")
            .or_else(|| raw.get("bill_id"))
            .or_else(|| raw.get("BillId"))
            .and_then(|v| match v {
                Value::String(s) => Some(s.clone()),
                Value::Number(n) => Some(n.to_string()),
                _ => None,
            })?;
        if bill_id.is_empty() {
            return None;
        }
        let saapa_id = raw.get("id").and_then(|v| v.as_i64().or_else(|| v.as_str()?.parse().ok()));
        let label = raw
            .get("bill_title")
            .or_else(|| raw.get("title"))
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        let city = raw
            .get("co_code_title")
            .or_else(|| raw.get("city"))
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        let address = raw
            .get("address")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        Some(Self {
            bill_id,
            label,
            city,
            address,
            saapa_id,
        })
    }

    pub fn display_label(&self) -> String {
        let mut parts = Vec::new();
        if !self.label.is_empty() {
            parts.push(self.label.clone());
        }
        if !self.city.is_empty() {
            parts.push(format!("({})", self.city));
        }
        if !parts.is_empty() {
            format!("{} - {}", parts.join(" "), self.bill_id)
        } else if !self.bill_id.is_empty() {
            self.bill_id.clone()
        } else {
            "(unnamed bill)".to_string()
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct Blackout {
    #[serde(default)]
    pub outage_date: String,
    #[serde(default)]
    pub outage_time: String,
    #[serde(default)]
    pub outage_stop_time: String,
    #[serde(default)]
    pub reason_outage: String,
    #[serde(default)]
    pub reg_date: String,
    #[serde(default)]
    pub registrar: String,
    #[serde(default)]
    pub outage_number: String,
    #[serde(default)]
    pub address: String,
    #[serde(default)]
    pub bill_id: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BlackoutView {
    #[serde(flatten)]
    pub blackout: Blackout,
    pub weekday: String,
    pub is_today: bool,
    pub duration_minutes: Option<i64>,
    pub start_epoch_ms: Option<i64>,
}

impl Blackout {
    pub fn from_api(raw: &Value, bill_id: &str) -> Self {
        let get_str = |k: &str| -> String {
            raw.get(k)
                .and_then(|v| match v {
                    Value::String(s) => Some(s.clone()),
                    Value::Number(n) => Some(n.to_string()),
                    _ => None,
                })
                .unwrap_or_default()
        };
        Self {
            outage_date: get_str("outage_date"),
            outage_time: get_str("outage_time"),
            outage_stop_time: get_str("outage_stop_time"),
            reason_outage: get_str("reason_outage"),
            reg_date: get_str("reg_date"),
            registrar: get_str("registrar"),
            outage_number: get_str("outage_number"),
            address: get_str("address"),
            bill_id: bill_id.to_string(),
        }
    }

    pub fn key(&self) -> String {
        if !self.outage_number.is_empty() {
            format!("num:{}", self.outage_number)
        } else {
            format!(
                "addr:{}|{}|{}|{}",
                self.address, self.outage_date, self.outage_time, self.outage_stop_time
            )
        }
    }

    pub fn weekday_persian(&self) -> String {
        JalaliDate::parse(&self.outage_date)
            .map(|d| d.weekday_persian().to_string())
            .unwrap_or_default()
    }

    pub fn is_today(&self) -> bool {
        let today = JalaliDate::today();
        self.outage_date == today.format_dash() || self.outage_date == today.format_slash()
    }

    pub fn duration_minutes(&self) -> Option<i64> {
        let start = parse_jalali_datetime(&self.outage_date, &self.outage_time)?;
        if self.outage_stop_time.trim().is_empty() {
            return None;
        }
        let mut stop = parse_jalali_datetime(&self.outage_date, &self.outage_stop_time)?;
        if stop < start {
            stop += chrono::Duration::days(1);
        }
        let mins = (stop - start).num_minutes();
        if mins >= 0 { Some(mins) } else { None }
    }

    pub fn to_view(&self) -> BlackoutView {
        let start_epoch_ms = parse_jalali_datetime(&self.outage_date, &self.outage_time)
            .and_then(|naive| {
                use chrono::TimeZone;
                chrono::Local.from_local_datetime(&naive).single()
            })
            .map(|dt| dt.timestamp_millis());

        BlackoutView {
            blackout: self.clone(),
            weekday: self.weekday_persian(),
            is_today: self.is_today(),
            duration_minutes: self.duration_minutes(),
            start_epoch_ms,
        }
    }
}
