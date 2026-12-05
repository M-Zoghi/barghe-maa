use chrono::{Datelike, Local, NaiveDate, NaiveDateTime, NaiveTime};

/// Persian weekday names aligned with Jalali week (Saturday = 0 .. Friday = 6).
pub const WEEKDAY_NAMES_FA: [&str; 7] = [
    "شنبه",
    "یکشنبه",
    "دوشنبه",
    "سه‌شنبه",
    "چهارشنبه",
    "پنج‌شنبه",
    "جمعه",
];

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct JalaliDate {
    pub year: i32,
    pub month: u32,
    pub day: u32,
}

impl JalaliDate {
    pub fn from_gregorian(date: NaiveDate) -> Self {
        let gy = date.year();
        let gm = date.month() as i32;
        let gd = date.day() as i32;

        let g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
        let gy2 = if gm > 2 { gy + 1 } else { gy };
        let mut days = 355666
            + (365 * gy)
            + ((gy2 + 3) / 4)
            - ((gy2 + 99) / 100)
            + ((gy2 + 399) / 400)
            + gd
            + g_d_m[(gm - 1) as usize];

        let mut jy = -1595 + 33 * (days / 12053);
        days %= 12053;
        jy += 4 * (days / 1461);
        days %= 1461;
        if days > 365 {
            jy += (days - 1) / 365;
            days = (days - 1) % 365;
        }
        let (jm, jd) = if days < 186 {
            (1 + days / 31, 1 + (days % 31))
        } else {
            (7 + (days - 186) / 30, 1 + ((days - 186) % 30))
        };

        Self {
            year: jy,
            month: jm as u32,
            day: jd as u32,
        }
    }

    pub fn to_gregorian(self) -> Option<NaiveDate> {
        let mut jy = self.year + 1595;
        let mut days = -355668
            + (365 * jy)
            + ((jy / 33) * 8)
            + (((jy % 33) + 3) / 4)
            + (self.day as i32)
            + if (self.month as i32) < 7 {
                ((self.month as i32) - 1) * 31
            } else {
                ((self.month as i32) - 7) * 30 + 186
            };

        let mut gy = 400 * (days / 146097);
        days %= 146097;
        if days > 36524 {
            days -= 1;
            gy += 100 * (days / 36524);
            days %= 36524;
            if days >= 365 {
                days += 1;
            }
        }
        gy += 4 * (days / 1461);
        days %= 1461;
        if days > 365 {
            gy += (days - 1) / 365;
            days = (days - 1) % 365;
        }
        let mut gd = days + 1;
        let sal_a = [
            0,
            31,
            if (gy % 4 == 0 && gy % 100 != 0) || (gy % 400 == 0) {
                29
            } else {
                28
            },
            31,
            30,
            31,
            30,
            31,
            31,
            30,
            31,
            30,
            31,
        ];
        let mut gm = 1;
        while gm <= 12 && gd > sal_a[gm] {
            gd -= sal_a[gm];
            gm += 1;
        }
        let _ = &mut jy;
        NaiveDate::from_ymd_opt(gy, gm as u32, gd as u32)
    }

    pub fn today() -> Self {
        Self::from_gregorian(Local::now().date_naive())
    }

    /// Weekday index: Saturday = 0, Sunday = 1, ..., Friday = 6.
    pub fn weekday(self) -> usize {
        if let Some(g) = self.to_gregorian() {
            // chrono::Weekday::num_days_from_sunday(): Sun=0..Sat=6
            // Convert to Sat=0, Sun=1..Fri=6
            ((g.weekday().num_days_from_sunday() + 1) % 7) as usize
        } else {
            0
        }
    }

    pub fn weekday_persian(self) -> &'static str {
        WEEKDAY_NAMES_FA[self.weekday()]
    }

    pub fn format_dash(self) -> String {
        format!("{:04}-{:02}-{:02}", self.year, self.month, self.day)
    }

    pub fn format_slash(self) -> String {
        format!("{:04}/{:02}/{:02}", self.year, self.month, self.day)
    }

    pub fn add_days(self, delta: i64) -> Self {
        if let Some(g) = self.to_gregorian() {
            if let Some(next) = g.checked_add_signed(chrono::Duration::days(delta)) {
                return Self::from_gregorian(next);
            }
        }
        self
    }

    pub fn parse(s: &str) -> Option<Self> {
        let s = s.trim();
        let sep = if s.contains('-') {
            '-'
        } else if s.contains('/') {
            '/'
        } else {
            return None;
        };
        let parts: Vec<&str> = s.split(sep).collect();
        if parts.len() != 3 {
            return None;
        }
        let year: i32 = parts[0].parse().ok()?;
        let month: u32 = parts[1].parse().ok()?;
        let day: u32 = parts[2].parse().ok()?;
        if !(1..=12).contains(&month) || !(1..=31).contains(&day) {
            return None;
        }
        Some(Self { year, month, day })
    }
}

pub fn parse_jalali_datetime(date_str: &str, time_str: &str) -> Option<NaiveDateTime> {
    let jdate = JalaliDate::parse(date_str)?;
    let gdate = jdate.to_gregorian()?;
    let t_str = if time_str.trim().is_empty() {
        "00:00"
    } else {
        time_str.trim()
    };
    let parts: Vec<&str> = t_str.split(':').collect();
    if parts.len() < 2 {
        return None;
    }
    let h: u32 = parts[0].parse().ok()?;
    let m: u32 = parts[1].parse().ok()?;
    let time = NaiveTime::from_hms_opt(h, m, 0)?;
    Some(NaiveDateTime::new(gdate, time))
}

pub fn current_date_info() -> (String, String, String) {
    let now = Local::now();
    let j = JalaliDate::from_gregorian(now.date_naive());
    let weekday = j.weekday_persian().to_string();
    let jalali = j.format_slash();
    let gregorian = now.format("%Y-%m-%d").to_string();
    (weekday, jalali, gregorian)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_gregorian_jalali_roundtrip() {
        let g = NaiveDate::from_ymd_opt(2026, 12, 5).unwrap();
        let j = JalaliDate::from_gregorian(g);
        assert_eq!(j, JalaliDate { year: 1405, month: 9, day: 14 });
        assert_eq!(j.weekday(), 0); // Saturday
        assert_eq!(j.weekday_persian(), "شنبه");
        assert_eq!(j.to_gregorian(), Some(g));
    }

    #[test]
    fn test_parse_and_time() {
        let dt = parse_jalali_datetime("1405-09-14", "13:25").unwrap();
        assert_eq!(dt.date(), NaiveDate::from_ymd_opt(2026, 12, 5).unwrap());
        assert_eq!(dt.hour(), 13);
        assert_eq!(dt.minute(), 25);
    }
}
