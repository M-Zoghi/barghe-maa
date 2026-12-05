use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::PathBuf;

use crate::config::app_data_dir;
use crate::models::{Bill, Blackout};

const HISTORY_FILE_NAME: &str = "BargheMaaHistory.json";
const HISTORY_MAX_ENTRIES: usize = 5000;

pub struct HistoryStore {
    path: PathBuf,
    by_bill: HashMap<String, Vec<Blackout>>,
}

impl HistoryStore {
    pub fn load() -> Self {
        let path = app_data_dir().join(HISTORY_FILE_NAME);
        let mut by_bill: HashMap<String, Vec<Blackout>> = HashMap::new();

        let read_path = if path.exists() {
            path.clone()
        } else {
            let legacy = app_data_dir().join("history.json");
            if legacy.exists() { legacy } else { path.clone() }
        };

        if let Ok(text) = fs::read_to_string(&read_path) {
            if let Ok(map) = serde_json::from_str::<HashMap<String, Vec<Blackout>>>(&text) {
                by_bill = map;
            } else if let Ok(list) = serde_json::from_str::<Vec<Blackout>>(&text) {
                // Legacy flat-list format
                by_bill.insert(String::new(), list);
            }
        }

        Self { path, by_bill }
    }

    pub fn save(&self) -> Result<(), String> {
        if let Some(parent) = self.path.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("Failed to create history dir: {e}"))?;
        }
        let json = serde_json::to_string_pretty(&self.by_bill)
            .map_err(|e| format!("Failed to serialize history: {e}"))?;
        fs::write(&self.path, json).map_err(|e| format!("Failed to write history: {e}"))?;
        Ok(())
    }

    /// Merge new entries with global deduplication by `Blackout::key()`.
    /// Returns the number of newly added entries.
    pub fn merge(&mut self, entries: &[Blackout]) -> usize {
        let mut seen: HashSet<String> = HashSet::new();
        for list in self.by_bill.values() {
            for b in list {
                seen.insert(b.key());
            }
        }

        let mut added = 0;
        for b in entries {
            let k = b.key();
            if seen.insert(k) {
                self.by_bill
                    .entry(b.bill_id.clone())
                    .or_default()
                    .push(b.clone());
                added += 1;
            }
        }

        // Enforce cap across all buckets if needed.
        let total: usize = self.by_bill.values().map(|v| v.len()).sum();
        if total > HISTORY_MAX_ENTRIES {
            let mut excess = total - HISTORY_MAX_ENTRIES;
            for list in self.by_bill.values_mut() {
                if excess == 0 {
                    break;
                }
                let drop_n = excess.min(list.len());
                list.drain(0..drop_n);
                excess -= drop_n;
            }
        }

        if added > 0 {
            let _ = self.save();
        }
        added
    }

    pub fn all_entries(&self) -> Vec<Blackout> {
        let mut out = Vec::new();
        let mut seen = HashSet::new();
        for list in self.by_bill.values() {
            for b in list {
                if seen.insert(b.key()) {
                    out.push(b.clone());
                }
            }
        }
        out
    }

    pub fn entries_for_bill(&self, bill_id: &str, bills: &[Bill]) -> Vec<Blackout> {
        let all = self.all_entries();
        if bill_id == "__all__" {
            return all;
        }
        if bill_id == "__others__" {
            let known_addrs: HashSet<&str> = bills
                .iter()
                .map(|b| b.address.trim())
                .filter(|a| !a.is_empty())
                .collect();
            let known_ids: HashSet<&str> = bills.iter().map(|b| b.bill_id.as_str()).collect();
            return all
                .into_iter()
                .filter(|b| {
                    let addr = b.address.trim();
                    let by_addr = !addr.is_empty() && known_addrs.contains(addr);
                    let by_id = known_ids.contains(b.bill_id.as_str());
                    !by_addr && !by_id
                })
                .collect();
        }

        let target_addr = bills
            .iter()
            .find(|b| b.bill_id == bill_id)
            .map(|b| b.address.trim().to_string())
            .unwrap_or_default();

        all.into_iter()
            .filter(|b| {
                if !target_addr.is_empty() && b.address.trim() == target_addr {
                    true
                } else {
                    b.bill_id == bill_id
                }
            })
            .collect()
    }

    pub fn export_json(&self, bill_id: Option<&str>, bills: &[Bill]) -> Result<String, String> {
        match bill_id {
            Some(bid) => {
                let entries = self.entries_for_bill(bid, bills);
                serde_json::to_string_pretty(&entries).map_err(|e| e.to_string())
            }
            None => serde_json::to_string_pretty(&self.by_bill).map_err(|e| e.to_string()),
        }
    }

    pub fn clear_all(&mut self) -> Result<(), String> {
        self.by_bill.clear();
        self.save()
    }

    pub fn clear_bill(&mut self, bill_id: &str) -> Result<(), String> {
        self.by_bill.remove(bill_id);
        self.save()
    }

    pub fn import_json(&mut self, raw_json: &str, target_bill_id: Option<&str>) -> Result<usize, String> {
        if let Ok(map) = serde_json::from_str::<HashMap<String, Vec<Blackout>>>(raw_json) {
            let mut all = Vec::new();
            for list in map.values() {
                all.extend(list.iter().cloned());
            }
            return Ok(self.merge(&all));
        }
        if let Ok(mut list) = serde_json::from_str::<Vec<Blackout>>(raw_json) {
            if let Some(bid) = target_bill_id {
                for b in &mut list {
                    if b.bill_id.is_empty() {
                        b.bill_id = bid.to_string();
                    }
                }
            }
            return Ok(self.merge(&list));
        }
        Err("Invalid history JSON format".into())
    }
}
