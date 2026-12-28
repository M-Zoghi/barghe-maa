use std::time::Duration;

use base64::Engine;
use reqwest::header::{HeaderMap, HeaderValue, ACCEPT, ACCEPT_LANGUAGE, AUTHORIZATION, CONTENT_TYPE, ORIGIN, REFERER, USER_AGENT};
use reqwest::Client;
use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::jalali::JalaliDate;
use crate::models::{Bill, Blackout};

const API_ROOT: &str = "https://uiapi.saapa.ir/api";
const API_BASE: &str = "https://uiapi.saapa.ir/api/ebills";
const REQUEST_TIMEOUT_SECS: u64 = 12;
const REQUEST_SOURCE_WEB: u8 = 5;

#[derive(Debug, Clone, Serialize)]
pub struct FetchResult {
    pub current: Vec<Blackout>,
    pub planned: Vec<Blackout>,
}

#[derive(Debug, Clone)]
pub enum ApiError {
    TokenExpired,
    Message(String),
}

impl std::fmt::Display for ApiError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            ApiError::TokenExpired => write!(f, "Token expired or invalid (401 Unauthorized)"),
            ApiError::Message(m) => write!(f, "{m}"),
        }
    }
}

fn build_client() -> Result<Client, ApiError> {
    Client::builder()
        .timeout(Duration::from_secs(REQUEST_TIMEOUT_SECS))
        .build()
        .map_err(|e| ApiError::Message(format!("HTTP client error: {e}")))
}

fn spa_headers(content_type: &str, token: Option<&str>) -> HeaderMap {
    let mut map = HeaderMap::new();
    map.insert(ACCEPT, HeaderValue::from_static("application/json, text/plain, */*"));
    map.insert(ACCEPT_LANGUAGE, HeaderValue::from_static("en-US,en;q=0.9,fa;q=0.8"));
    if let Ok(ct) = HeaderValue::from_str(content_type) {
        map.insert(CONTENT_TYPE, ct);
    }
    map.insert(ORIGIN, HeaderValue::from_static("https://ios.bargheman.com"));
    map.insert(REFERER, HeaderValue::from_static("https://ios.bargheman.com/"));
    map.insert(
        USER_AGENT,
        HeaderValue::from_static(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
        ),
    );
    if let Some(t) = token {
        if let Ok(val) = HeaderValue::from_str(&format!("Bearer {t}")) {
            map.insert(AUTHORIZATION, val);
        }
    }
    map
}

fn format_server_error(endpoint: &str, status: reqwest::StatusCode, body_text: &str) -> String {
    if let Ok(json) = serde_json::from_str::<Value>(body_text) {
        if let Some(err_msg) = json
            .get("error")
            .and_then(|e| e.as_array())
            .and_then(|a| a.first())
            .and_then(|o| o.get("ErrorMsg").or_else(|| o.get("message")))
            .and_then(|m| m.as_str())
        {
            if !err_msg.trim().is_empty() {
                return format!("{endpoint} (HTTP {}): {}", status.as_u16(), err_msg.trim());
            }
        }
        if let Some(msg) = json
            .get("message")
            .or_else(|| json.get("title"))
            .or_else(|| json.get("error"))
            .and_then(|m| m.as_str())
        {
            if !msg.trim().is_empty() {
                return format!("{endpoint} (HTTP {}): {}", status.as_u16(), msg.trim());
            }
        }
    }
    let snippet: String = body_text.trim().chars().take(300).collect();
    if snippet.is_empty() {
        format!("{endpoint} failed with HTTP {}", status.as_u16())
    } else {
        format!("{endpoint} (HTTP {}): {snippet}", status.as_u16())
    }
}

async fn post_ebill_list(
    client: &Client,
    endpoint: &str,
    payload: &Value,
    token: &str,
) -> Result<Vec<Value>, ApiError> {
    let url = format!("{API_BASE}/{endpoint}");
    let mut last_err = String::new();

    for attempt in 0..3 {
        let res = client
            .post(&url)
            .header(ACCEPT, "application/json, text/plain, */*")
            .header(CONTENT_TYPE, "application/json")
            .header(AUTHORIZATION, format!("Bearer {token}"))
            .json(payload)
            .send()
            .await;

        match res {
            Ok(resp) => {
                let status = resp.status();
                if status.as_u16() == 401 {
                    return Err(ApiError::TokenExpired);
                }
                if !status.is_success() {
                    let err_body = resp.text().await.unwrap_or_default();
                    last_err = format_server_error(endpoint, status, &err_body);
                    // Don't retry client errors (4xx) since payload/auth won't change.
                    if status.is_client_error() {
                        return Err(ApiError::Message(last_err));
                    }
                } else {
                    let body: Value = resp
                        .json()
                        .await
                        .map_err(|e| ApiError::Message(format!("Invalid JSON from {endpoint}: {e}")))?;
                    let arr = body
                        .get("data")
                        .and_then(|d| d.as_array())
                        .cloned()
                        .unwrap_or_default();
                    return Ok(arr);
                }
            }
            Err(e) => {
                last_err = e.to_string();
            }
        }
        if attempt < 2 {
            tokio::time::sleep(Duration::from_millis(1000 * (attempt as u64 + 1))).await;
        }
    }

    Err(ApiError::Message(format!("{endpoint} failed: {last_err}")))
}

pub async fn fetch_blackouts(bill_id: &str, token: &str) -> Result<FetchResult, ApiError> {
    if bill_id.trim().is_empty() {
        return Err(ApiError::Message("bill_id is required".into()));
    }
    let client = build_client()?;
    let today = JalaliDate::today();
    let today_str = today.format_slash();
    let future_str = today.add_days(5).format_slash();

    let raw_current = post_ebill_list(
        &client,
        "BlackoutsReport",
        &serde_json::json!({ "bill_id": bill_id, "date": today_str }),
        token,
    )
    .await?;

    let raw_planned = post_ebill_list(
        &client,
        "PlannedBlackoutsReport",
        &serde_json::json!({ "bill_id": bill_id, "from_date": today_str, "to_date": future_str }),
        token,
    )
    .await?;

    Ok(FetchResult {
        current: raw_current
            .iter()
            .map(|r| Blackout::from_api(r, bill_id))
            .collect(),
        planned: raw_planned
            .iter()
            .map(|r| Blackout::from_api(r, bill_id))
            .collect(),
    })
}

pub async fn send_otp_code(mobile: &str) -> Result<(), String> {
    let client = build_client().map_err(|e| e.to_string())?;
    let url = format!("{API_ROOT}/otp/sendCode");
    let body = serde_json::json!({ "mobile": mobile }).to_string();
    let resp = client
        .post(&url)
        .headers(spa_headers("text/plain", None))
        .body(body)
        .send()
        .await
        .map_err(|e| format!("sendCode failed: {e}"))?;

    check_auth_response(resp).await.map(|_| ())
}

pub async fn verify_otp_code(mobile: &str, code: &str) -> Result<String, String> {
    let client = build_client().map_err(|e| e.to_string())?;
    let url = format!("{API_ROOT}/otp/verifyCode");
    let body = serde_json::json!({
        "mobile": mobile,
        "code": code,
        "request_source": REQUEST_SOURCE_WEB,
        "device_token": ""
    })
    .to_string();
    let resp = client
        .post(&url)
        .headers(spa_headers("text/plain", None))
        .body(body)
        .send()
        .await
        .map_err(|e| format!("verifyCode failed: {e}"))?;

    let json = check_auth_response(resp).await?;
    extract_token(&json).ok_or_else(|| "verifyCode response did not contain a token".to_string())
}

pub async fn get_bills(token: &str) -> Result<Vec<Bill>, String> {
    let client = build_client().map_err(|e| e.to_string())?;
    let url = format!("{API_BASE}/GetBills");
    let resp = client
        .get(&url)
        .headers(spa_headers("application/json", Some(token)))
        .send()
        .await
        .map_err(|e| format!("GetBills failed: {e}"))?;

    if resp.status().as_u16() == 401 {
        return Err("Token expired (401)".into());
    }
    if !resp.status().is_success() {
        return Err(format!("GetBills returned HTTP {}", resp.status()));
    }
    let body: Value = resp
        .json()
        .await
        .map_err(|e| format!("GetBills invalid JSON: {e}"))?;

    let raw_bills = extract_bills_array(&body);
    Ok(raw_bills.iter().filter_map(Bill::from_api).collect())
}

pub async fn get_power_bill_data(
    bill_identifier: &str,
    mobile_no: &str,
    token: &str,
) -> Result<Value, ApiError> {
    let client = build_client()?;
    let url = format!("{API_BASE}/GetPowerBillData");
    let payload = serde_json::json!({
        "bill_identifier": bill_identifier,
        "MobileNo": mobile_no
    })
    .to_string();
    let resp = client
        .post(&url)
        .headers(spa_headers("text/plain", Some(token)))
        .body(payload)
        .send()
        .await
        .map_err(|e| ApiError::Message(format!("GetPowerBillData failed: {e}")))?;

    if resp.status().as_u16() == 401 {
        return Err(ApiError::TokenExpired);
    }
    if !resp.status().is_success() {
        return Err(ApiError::Message(format!("HTTP {}", resp.status())));
    }
    let body: Value = resp
        .json()
        .await
        .map_err(|e| ApiError::Message(format!("Invalid JSON: {e}")))?;
    body.get("data")
        .cloned()
        .ok_or_else(|| ApiError::Message("Unexpected response shape".into()))
}

pub async fn add_bill_api(
    bill_identifier: &str,
    bill_title: &str,
    token: &str,
) -> Result<i64, ApiError> {
    let client = build_client()?;
    let url = format!("{API_BASE}/AddBill");
    let payload = serde_json::json!({
        "bill_identifier": bill_identifier,
        "bill_title": bill_title
    })
    .to_string();
    let resp = client
        .post(&url)
        .headers(spa_headers("text/plain", Some(token)))
        .body(payload)
        .send()
        .await
        .map_err(|e| ApiError::Message(format!("AddBill failed: {e}")))?;

    if resp.status().as_u16() == 401 {
        return Err(ApiError::TokenExpired);
    }
    if !resp.status().is_success() {
        return Err(ApiError::Message(format!("HTTP {}", resp.status())));
    }
    let body: Value = resp
        .json()
        .await
        .map_err(|e| ApiError::Message(format!("Invalid JSON: {e}")))?;
    body.get("data")
        .and_then(|d| d.get("id"))
        .and_then(|id| id.as_i64())
        .ok_or_else(|| ApiError::Message("AddBill response missing 'id'".into()))
}

pub async fn remove_bill_api(saapa_id: i64, token: &str) -> Result<(), ApiError> {
    let client = build_client()?;
    let url = format!("{API_BASE}/RemoveBill");
    let resp = client
        .post(&url)
        .headers(spa_headers("application/json", Some(token)))
        .json(&serde_json::json!({ "id": saapa_id }))
        .send()
        .await
        .map_err(|e| ApiError::Message(format!("RemoveBill failed: {e}")))?;

    if resp.status().as_u16() == 401 {
        return Err(ApiError::TokenExpired);
    }
    if !resp.status().is_success() {
        return Err(ApiError::Message(format!("HTTP {}", resp.status())));
    }
    Ok(())
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct JwtInfo {
    pub exp_epoch_secs: Option<i64>,
    pub expired: bool,
}

pub fn decode_jwt_expiration(token: &str) -> JwtInfo {
    let parts: Vec<&str> = token.split('.').collect();
    if parts.len() != 3 {
        return JwtInfo {
            exp_epoch_secs: None,
            expired: false,
        };
    }
    let mut b64 = parts[1].to_string();
    while b64.len() % 4 != 0 {
        b64.push('=');
    }
    let decoded = base64::engine::general_purpose::URL_SAFE
        .decode(b64.as_bytes())
        .ok();
    let exp = decoded
        .and_then(|bytes| serde_json::from_slice::<Value>(&bytes).ok())
        .and_then(|v| v.get("exp").and_then(|e| e.as_i64()));
    let now_secs = chrono::Utc::now().timestamp();
    JwtInfo {
        exp_epoch_secs: exp,
        expired: exp.map(|e| e <= now_secs).unwrap_or(false),
    }
}

async fn check_auth_response(resp: reqwest::Response) -> Result<Value, String> {
    let status = resp.status();
    let ct = resp
        .headers()
        .get(CONTENT_TYPE)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("")
        .to_string();
    if ct.contains("text/html") {
        return Err(format!(
            "Server returned HTML (likely geo-blocked, HTTP {}). You may need to be on an Iranian IP.",
            status.as_u16()
        ));
    }
    let body: Value = resp
        .json()
        .await
        .map_err(|e| format!("Server returned non-JSON: {e}"))?;
    if !status.is_success() {
        if let Some(err_msg) = body
            .get("error")
            .and_then(|e| e.as_array())
            .and_then(|a| a.first())
            .and_then(|o| o.get("ErrorMsg"))
            .and_then(|m| m.as_str())
        {
            if !err_msg.is_empty() {
                return Err(err_msg.to_string());
            }
        }
        let msg = body
            .get("message")
            .or_else(|| body.get("title"))
            .and_then(|m| m.as_str())
            .map(String::from)
            .unwrap_or_else(|| format!("HTTP {}", status.as_u16()));
        return Err(msg);
    }
    Ok(body)
}

fn extract_token(body: &Value) -> Option<String> {
    let obj = body.as_object()?;
    for key in ["token", "access_token", "jwt", "Token"] {
        if let Some(s) = obj.get(key).and_then(|v| v.as_str()) {
            if !s.is_empty() {
                return Some(s.to_string());
            }
        }
    }
    if let Some(data) = obj.get("data") {
        if let Some(s) = data.as_str() {
            if !s.is_empty() {
                return Some(s.to_string());
            }
        }
        if let Some(d_obj) = data.as_object() {
            for key in ["token", "access_token", "jwt", "_token", "Token"] {
                if let Some(s) = d_obj.get(key).and_then(|v| v.as_str()) {
                    if !s.is_empty() {
                        return Some(s.to_string());
                    }
                }
            }
        }
    }
    None
}

fn extract_bills_array(body: &Value) -> Vec<Value> {
    if let Some(arr) = body.as_array() {
        return arr.clone();
    }
    let Some(obj) = body.as_object() else {
        return Vec::new();
    };
    for outer in ["data", "result", "items", "bills"] {
        if let Some(container) = obj.get(outer) {
            if let Some(arr) = container.as_array() {
                return arr.clone();
            }
            if let Some(c_obj) = container.as_object() {
                for inner in ["bill_data", "bills", "items", "result", "list", "data"] {
                    if let Some(arr) = c_obj.get(inner).and_then(|v| v.as_array()) {
                        return arr.clone();
                    }
                }
            }
        }
    }
    Vec::new()
}
