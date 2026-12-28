const { invoke } = window.__TAURI__.core;

const WEEKDAYS_FA = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه"];

const I18N = {
  en: {
    billLabel: "Bill:",
    allBills: "All Bills",
    others: "Others",
    tipInfo: "View power bill details",
    tipRefresh: "Refresh now",
    tipSettings: "Settings",
    tabs: {
      planned: "Planned",
      current: "Current",
      history: "History",
      prediction: "Prediction",
      statistics: "Statistics",
      heatmap: "Heatmap",
    },
    cols: {
      outage_date: "Outage Date",
      weekday: "Weekday",
      bill_label: "Bill",
      outage_time: "Start Time",
      outage_stop_time: "Stop Time",
      reason_outage: "Reason",
      reg_date: "Register Date",
      registrar: "Registrar",
      outage_number: "Outage No.",
      address: "Address",
    },
    noBlackouts: "No blackouts to display.",
    ready: "Ready",
    fetching: "Fetching blackout data...",
    lastUpdate: "Last update:",
    sessionExpired: "Session expired — please re-login.",
    copied: "Blackout info copied to clipboard.",
    copyAction: "Copy Blackout Info",
    noUpcoming: "No upcoming blackouts",
    inProgress: "Blackout in progress",
    nextIn: "Next blackout in",
    notifTitle: "Barghe Maa Alert",
    notifBody: (m) => `Blackout in ${m} minutes!`,
    predEmpty: "Not enough history yet to predict blackout patterns.",
    predMostLikely: "Most likely pattern:",
    predOccurrences: "occurrences",
    predCols: ["Weekday", "Start Window", "Next Predicted", "Count", "Avg Duration", "Confidence"],
    statTotal: "Total Blackouts",
    statDuration: "Total Duration",
    statAvg: "Avg Duration",
    statMost: "Most Blackouts",
    minUnit: "min",
    hourUnit: "h",
    statTopDays: "Top Weekdays",
    statTopHours: "Top Hours",
    hmTitle: "Blackout Frequency by Weekday & Hour",
    hmLow: "Low",
    hmHigh: "High",
    hmUnit: "blackouts",
    billDetails: "Power Bill Details",
    noBill: "No bill configured.",
    loading: "Loading...",
    settingsTitle: "Settings",
    language: "Language",
    bills: "Bills",
    noBills: "No bills",
    add: "Add",
    remove: "Remove",
    refreshNotif: "Refresh & Notifications",
    autoRefreshMin: "Auto-refresh (min):",
    remindersMin: "Reminders (min):",
    refreshStartup: "Refresh on startup",
    muteNotif: "Mute notifications",
    startMin: "Start minimized to tray",
    githubUpdate: "GitHub Auto-Update",
    checkUpdates: "Check Updates",
    checking: "Checking GitHub...",
    upToDate: "You are up to date",
    newVersion: "New version available:",
    downloadUpdate: "Download & Update",
    openRelease: "Open Release Page",
    exportHistory: "Export History",
    relogin: "Re-Login",
    saveSettings: "Save Settings",
    signInTitle: "Sign In to BargheMaa",
    mobileLbl: "Mobile Number (09xxxxxxxxx)",
    sendSms: "Send SMS",
    codeLbl: "Verification Code",
    verifySignIn: "Verify & Sign In",
    orManual: "Or enter manually:",
    saveManual: "Save Manual Credentials",
  },
  fa: {
    billLabel: "قبض:",
    allBills: "همه قبض‌ها",
    others: "سایر",
    tipInfo: "مشاهده جزئیات قبض برق",
    tipRefresh: "بروزرسانی",
    tipSettings: "تنظیمات",
    tabs: {
      planned: "برنامه‌ریزی شده",
      current: "امروز",
      history: "تاریخچه",
      prediction: "پیش‌بینی",
      statistics: "آمار",
      heatmap: "نقشه حرارتی",
    },
    cols: {
      outage_date: "تاریخ قطعی",
      weekday: "روز هفته",
      bill_label: "قبض",
      outage_time: "شروع",
      outage_stop_time: "پایان",
      reason_outage: "علت",
      reg_date: "تاریخ ثبت",
      registrar: "ثبت‌کننده",
      outage_number: "شماره قطعی",
      address: "آدرس",
    },
    noBlackouts: "موردی برای نمایش وجود ندارد.",
    ready: "آماده",
    fetching: "در حال دریافت اطلاعات قطعی...",
    lastUpdate: "آخرین بروزرسانی:",
    sessionExpired: "نشست منقضی شد — لطفاً دوباره وارد شوید.",
    copied: "اطلاعات قطعی در کلیپ‌بورد کپی شد.",
    copyAction: "کپی اطلاعات قطعی",
    noUpcoming: "قطعی در پیش نیست",
    inProgress: "قطعی در حال انجام است",
    nextIn: "تا قطعی بعدی:",
    notifTitle: "هشدار برق ما",
    notifBody: (m) => `قطعی برق تا ${m} دقیقه دیگر!`,
    predEmpty: "هنوز تاریخچه کافی برای پیش‌بینی الگوی قطعی وجود ندارد.",
    predMostLikely: "محتمل‌ترین الگو:",
    predOccurrences: "بار تکرار",
    predCols: ["روز هفته", "بازه شروع", "پیش‌بینی بعدی", "تعداد", "میانگین مدت", "اطمینان"],
    statTotal: "کل قطعی‌ها",
    statDuration: "مجموع مدت",
    statAvg: "میانگین مدت",
    statMost: "پرتکرارترین روز",
    minUnit: "دقیقه",
    hourUnit: "ساعت",
    statTopDays: "روزهای پرتکرار",
    statTopHours: "ساعات پرتکرار",
    hmTitle: "فراوانی قطعی بر اساس روز هفته و ساعت",
    hmLow: "کم",
    hmHigh: "زیاد",
    hmUnit: "قطعی",
    billDetails: "جزئیات قبض برق",
    noBill: "قبضی ثبت نشده است.",
    loading: "در حال بارگذاری...",
    settingsTitle: "تنظیمات",
    language: "زبان برنامه",
    bills: "قبض‌ها",
    noBills: "قبضی وجود ندارد",
    add: "افزودن",
    remove: "حذف",
    refreshNotif: "بروزرسانی و اعلان‌ها",
    autoRefreshMin: "بروزرسانی خودکار (دقیقه):",
    remindersMin: "یادآوری (دقیقه):",
    refreshStartup: "بروزرسانی هنگام اجرا",
    muteNotif: "بی‌صدا کردن اعلان‌ها",
    startMin: "اجرا به صورت مینیمایز در سینی سیستم",
    githubUpdate: "بروزرسانی خودکار گیت‌هاب",
    checkUpdates: "بررسی بروزرسانی",
    checking: "در حال بررسی گیت‌هاب...",
    upToDate: "برنامه بروز است",
    newVersion: "نسخه جدید موجود است:",
    downloadUpdate: "دانلود و نصب",
    openRelease: "باز کردن صفحه انتشار",
    exportHistory: "خروجی تاریخچه",
    relogin: "ورود مجدد",
    saveSettings: "ذخیره تنظیمات",
    signInTitle: "ورود به برق ما",
    mobileLbl: "شماره موبایل (09xxxxxxxxx)",
    sendSms: "ارسال پیامک",
    codeLbl: "کد تایید",
    verifySignIn: "تایید و ورود",
    orManual: "یا ورود دستی:",
    saveManual: "ذخیره اطلاعات دستی",
  },
};

const state = {
  bootstrap: null,
  viewsByBill: {},
  currentBillId: "__all__",
  sortState: {},
  nextBlackoutEpochMs: null,
  nextBlackoutBillId: null,
  lastRefreshAtMs: 0,
  firedReminders: new Set(),
  ctxTarget: null,
  lang: "en",
  lastRefreshText: null,
  lastRefreshDate: null,
  statusMode: "ready",
  billDetailsCache: {},
  plannedQuery: "",
  historyQuery: "",
  onModalCancel: null,
  lastTrayTip: "",
  lastTrayTipAt: 0,
  availableUpdate: null,
};

const el = (id) => document.getElementById(id);
const t = () => I18N[state.lang] || I18N.en;

function applyTheme(theme) {
  if (theme === "dark" || theme === "light") {
    document.documentElement.dataset.theme = theme;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

function applyIconStyle(style) {
  document.documentElement.dataset.icons = style === "mono" ? "mono" : "colored";
}

const SVG_ICONS = {
  info: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle data-ic-fill data-ic-stroke cx="12" cy="12" r="9.5" fill="#38bdf8" fill-opacity="0.16" stroke="#38bdf8"/><path data-ic-stroke d="M12 16v-4.5" stroke="#38bdf8"/><circle data-ic-dot cx="12" cy="8" r="1" fill="#38bdf8"/></svg>`,
  refresh: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path data-ic-stroke d="M21 12a9 9 0 0 0-15.5-6.3L3 8" stroke="#10b981"/><path data-ic-stroke d="M3 3v5h5" stroke="#10b981"/><path data-ic-stroke d="M3 12a9 9 0 0 0 15.5 6.3L21 16" stroke="#10b981"/><path data-ic-stroke d="M21 21v-5h-5" stroke="#10b981"/></svg>`,
  settings: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path data-ic-fill data-ic-stroke d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" fill="#f59e0b" fill-opacity="0.18" stroke="#f59e0b"/><path data-ic-stroke d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" stroke="#f59e0b"/></svg>`,
  bills: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path data-ic-fill data-ic-stroke d="M6 3h12a1.5 1.5 0 0 1 1.5 1.5v16l-2.5-1.5-2.5 1.5-2.5-1.5-2.5 1.5-2.5-1.5-2.5 1.5v-16A1.5 1.5 0 0 1 6 3Z" fill="#818cf8" fill-opacity="0.16" stroke="#818cf8"/><path data-ic-stroke d="M9 8.5h6M9 12.5h6M9 16h3.5" stroke="#818cf8"/></svg>`,
  notif: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path data-ic-fill data-ic-stroke d="M18 8.5a6 6 0 1 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 14.5 18 8.5Z" fill="#fbbf24" fill-opacity="0.18" stroke="#fbbf24"/><path data-ic-stroke d="M10 19a2 2 0 0 0 4 0" stroke="#fbbf24"/></svg>`,
  history: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle data-ic-fill data-ic-stroke cx="12" cy="12" r="9" fill="#06b6d4" fill-opacity="0.15" stroke="#06b6d4"/><path data-ic-stroke d="M12 7.5V12l3 2" stroke="#06b6d4"/></svg>`,
  calendar: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect data-ic-fill data-ic-stroke x="3" y="4.5" width="18" height="16.5" rx="2.5" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><path data-ic-stroke d="M8 2.5v3.5M16 2.5v3.5M3 9.5h18" stroke="#f43f5e"/><circle data-ic-dot cx="9" cy="14" r="1.1" fill="#f43f5e"/><circle data-ic-dot cx="15" cy="14" r="1.1" fill="#f43f5e"/></svg>`,
  logs: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect data-ic-fill data-ic-stroke x="3" y="4" width="18" height="16" rx="2.5" fill="#34d399" fill-opacity="0.14" stroke="#34d399"/><path data-ic-stroke d="M7.5 9.5 10.5 12l-3 2.5M12.5 14.5h4" stroke="#34d399"/></svg>`,
  account: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path data-ic-fill data-ic-stroke d="M12 3 4.5 6.2v5.4c0 4.6 3.2 8.7 7.5 9.9 4.3-1.2 7.5-5.3 7.5-9.9V6.2L12 3Z" fill="#a78bfa" fill-opacity="0.17" stroke="#a78bfa"/><circle data-ic-stroke cx="12" cy="10.5" r="2.2" stroke="#a78bfa"/><path data-ic-stroke d="M8.5 16.5c.9-1.4 2.1-2 3.5-2s2.6.6 3.5 2" stroke="#a78bfa"/></svg>`,
  about: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path data-ic-fill data-ic-stroke d="M13 2 4.5 13.5h6L9.5 22l10-12h-6L13 2Z" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b"/></svg>`,
  close: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round"><path data-ic-stroke d="M6 6l12 12M18 6 6 18" stroke="currentColor"/></svg>`,
};

function svgIcon(name) {
  return SVG_ICONS[name] || "";
}

function mountStaticIcons() {
  if (el("btn-info")) el("btn-info").innerHTML = svgIcon("info");
  if (el("btn-refresh")) el("btn-refresh").innerHTML = svgIcon("refresh");
  if (el("btn-settings")) el("btn-settings").innerHTML = svgIcon("settings");
  if (el("btn-banner-dismiss")) el("btn-banner-dismiss").innerHTML = svgIcon("close");
  if (el("btn-token-dismiss")) el("btn-token-dismiss").innerHTML = svgIcon("close");
  if (el("planned-search-clear")) el("planned-search-clear").innerHTML = svgIcon("close");
  if (el("history-search-clear")) el("history-search-clear").innerHTML = svgIcon("close");
  if (el("modal-close")) el("modal-close").innerHTML = svgIcon("close");
}

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
function fmtNum(val) {
  const s = String(val ?? "");
  if (state.lang !== "fa" || !state.bootstrap?.config?.persian_digits) return s;
  return s.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

function formatTimeForLang(d, lang) {
  if (!d) return "";
  const loc = lang === "fa"
    ? (state.bootstrap?.config?.persian_digits ? "fa-IR" : "fa-IR-u-nu-latn")
    : "en-US";
  return d.toLocaleTimeString(loc, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function applyLanguage(lang) {
  state.lang = lang === "fa" ? "fa" : "en";
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "fa" ? "rtl" : "ltr";

  const dict = t();
  document.querySelector(".toolbar-label").textContent = dict.billLabel;
  el("btn-info").title = dict.tipInfo;
  el("btn-refresh").title = dict.tipRefresh;
  el("btn-settings").title = dict.tipSettings;
  el("ctx-copy").textContent = dict.copyAction;
  if (el("planned-search")) el("planned-search").placeholder = state.lang === "fa" ? "جستجو در قطعی‌های برنامه‌ریزی شده..." : "Search planned (date, reason, address...)";
  if (el("history-search")) el("history-search").placeholder = state.lang === "fa" ? "جستجو در تاریخچه (تاریخ، علت، آدرس...)" : "Search history (date, reason, address...)";

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const key = btn.dataset.tab;
    if (dict.tabs[key]) btn.textContent = dict.tabs[key];
  });

  const hmHeader = document.querySelector(".heatmap-header > span");
  if (hmHeader) hmHeader.textContent = dict.hmTitle;
  const hmLegend = document.querySelectorAll(".heatmap-legend span");
  if (hmLegend.length >= 3) {
    hmLegend[0].textContent = dict.hmLow;
    hmLegend[2].textContent = dict.hmHigh;
  }
  if (state.statusMode === "ready") el("status-text").textContent = dict.ready;
  else if (state.statusMode === "lastUpdate" && state.lastRefreshDate) { state.lastRefreshText = formatTimeForLang(state.lastRefreshDate, state.lang); el("status-text").textContent = `${dict.lastUpdate} ${state.lastRefreshText}`; }

  refreshToday();
  renderBillsDropdown();
  renderActiveViews();
  checkTokenExpirationWarning();
}

function checkTokenExpirationWarning() {
  const banner = el("token-banner");
  const txt = el("token-banner-text");
  const btn = el("btn-token-relogin");
  if (!banner || !txt || !btn) return;
  const info = state.bootstrap?.jwt_info;
  if (!state.bootstrap?.has_credentials || !info) {
    banner.classList.add("hidden");
    return;
  }
  const isFa = state.lang === "fa";
  const nowSec = Math.floor(Date.now() / 1000);
  const remHours = info.exp_epoch_secs ? Math.max(0, Math.ceil((info.exp_epoch_secs - nowSec) / 3600)) : null;

  if (info.expired) {
    txt.textContent = isFa
      ? "توکن نشست شما منقضی شده است — لطفاً دوباره وارد شوید."
      : "Your session token has expired — please re-login.";
    btn.textContent = t().relogin;
    banner.classList.remove("hidden");
  } else if (remHours !== null && remHours <= 24) {
    txt.textContent = isFa
      ? `توکن شما تا ${fmtNum(remHours)} ساعت دیگر منقضی می‌شود.`
      : `Your session token expires in ${remHours} hour(s).`;
    btn.textContent = t().relogin;
    banner.classList.remove("hidden");
  } else {
    banner.classList.add("hidden");
  }
}

async function silentUpdateCheck() {
  try {
    const info = await invoke("check_updates");
    if (!info || !info.available) return;
    state.availableUpdate = info;
    el("btn-settings")?.classList.add("has-update");
    const banner = el("update-banner");
    const txt = el("update-banner-text");
    const btn = el("btn-banner-update");
    if (banner && txt && btn) {
      const isFa = state.lang === "fa";
      txt.textContent = isFa
        ? `نسخه جدید ${info.latest_version} منتشر شد!`
        : `New version ${info.latest_version} is available!`;
      btn.textContent = isFa ? "دانلود و نصب" : "Update Now";
      btn.onclick = async () => {
        if (info.download_url && info.asset_name) {
          btn.disabled = true;
          btn.textContent = isFa ? "در حال دانلود..." : "Downloading...";
          const progWrap = el("banner-prog-wrap");
          const progFill = el("banner-prog-fill");
          if (progWrap) progWrap.classList.remove("hidden");
          if (progFill) progFill.style.width = "0%";
          let unlisten = null;
          if (window.__TAURI__?.event?.listen) {
            unlisten = await window.__TAURI__.event.listen("update-progress", (ev) => {
              const { percent = 0 } = ev.payload || {};
              btn.textContent = `${fmtNum(percent)}%`;
              if (progFill) progFill.style.width = `${percent}%`;
            });
          }
          try {
            await invoke("apply_update", { downloadUrl: info.download_url, assetName: info.asset_name });
          } catch (e) {
            if (unlisten) unlisten();
            btn.disabled = false;
            btn.textContent = isFa ? "دانلود و نصب" : "Update Now";
            if (progWrap) progWrap.classList.add("hidden");
            showErrorModal(isFa ? "خطا در بروزرسانی" : "Update Error", String(e));
          }
        } else if (info.html_url) {
          invoke("open_external_url", { url: info.html_url });
        }
      };
      banner.classList.remove("hidden");
    }
  } catch (_) {}
}

async function init() {
  mountStaticIcons();
  bindEvents();
  await refreshToday();
  setInterval(refreshToday, 60000);
  setInterval(updateCountdown, 1000);

  try {
    state.bootstrap = await invoke("get_app_state");
    applyTheme(state.bootstrap?.config?.theme || "auto");
    applyIconStyle(state.bootstrap?.config?.icon_style || "colored");
    applyLanguage(state.bootstrap?.config?.language || "en");
    state.statusMode = "ready"; el("status-text").textContent = t().ready;

    if (!state.bootstrap.has_credentials) {
      openLoginModal();
      return;
    }
    checkTokenExpirationWarning();
    const cached = await invoke("get_cached_views");
    state.viewsByBill = cached;
    renderActiveViews();

    if (state.bootstrap?.config?.auto_check_updates !== false) {
      setTimeout(silentUpdateCheck, 3000);
    }
    if (state.bootstrap.config.refresh_on_startup) {
      await doRefresh();
    }
    setupAutoRefresh();
  } catch (err) {
    setStatus(false, `Startup error: ${err}`);
  }
}

function bindEvents() {
  el("bill-select").addEventListener("change", (e) => {
    state.currentBillId = e.target.value;
    renderActiveViews();
  });

  el("btn-refresh").addEventListener("click", () => doRefresh());
  el("btn-info").addEventListener("click", openBillInfoModal);
  el("btn-settings").addEventListener("click", () => openSettingsModal("general"));
  el("today-label").addEventListener("click", openCalendarModal);
  el("modal-close").addEventListener("click", closeModal);
  el("planned-search").addEventListener("input", (e) => {
    state.plannedQuery = normalizeSearchQuery(e.target.value);
    el("planned-search-clear").classList.toggle("hidden", !state.plannedQuery);
    const view = state.viewsByBill[state.currentBillId] || { planned: [] };
    renderPlannedFiltered(view.planned);
  });
  el("planned-search-clear").addEventListener("click", () => {
    state.plannedQuery = "";
    el("planned-search").value = "";
    el("planned-search-clear").classList.add("hidden");
    const view = state.viewsByBill[state.currentBillId] || { planned: [] };
    renderPlannedFiltered(view.planned);
  });
  el("history-search").addEventListener("input", (e) => {
    state.historyQuery = normalizeSearchQuery(e.target.value);
    el("history-search-clear").classList.toggle("hidden", !state.historyQuery);
    const view = state.viewsByBill[state.currentBillId] || { history: [] };
    renderHistoryFiltered(view.history);
  });
  el("history-search-clear").addEventListener("click", () => {
    state.historyQuery = "";
    el("history-search").value = "";
    el("history-search-clear").classList.add("hidden");
    const view = state.viewsByBill[state.currentBillId] || { history: [] };
    renderHistoryFiltered(view.history);
  });
  el("btn-banner-dismiss").addEventListener("click", () => el("update-banner").classList.add("hidden"));
  el("btn-token-relogin").addEventListener("click", () => {
    el("token-banner").classList.add("hidden");
    openLoginModal();
  });
  el("btn-token-dismiss").addEventListener("click", () => el("token-banner").classList.add("hidden"));
  el("modal-backdrop").addEventListener("click", (e) => {
    if (e.target === el("modal-backdrop")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      el("context-menu").classList.add("hidden");
      if (!el("modal-backdrop").classList.contains("hidden")) {
        closeModal();
      }
    } else if ((e.ctrlKey && e.key.toLowerCase() === "r") || e.key === "F5") {
      e.preventDefault();
      if (state.bootstrap?.has_credentials && !el("btn-refresh").disabled) {
        doRefresh();
      }
    }
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      el(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });

  document.addEventListener("click", () => el("context-menu").classList.add("hidden"));
  window.addEventListener("online", () => {
    if (state.bootstrap?.config?.refresh_on_reconnect && state.bootstrap?.has_credentials) {
      doRefresh();
    }
  });
  window.addEventListener("focus", () => {
    if (
      state.bootstrap?.config?.refresh_on_focus &&
      state.bootstrap?.has_credentials &&
      Date.now() - state.lastRefreshAtMs > 60000
    ) {
      doRefresh();
    }
  });

  el("ctx-copy").addEventListener("click", () => {
    if (!state.ctxTarget) return;
    const b = state.ctxTarget;
    const isFa = state.lang === "fa";
    const lines = isFa
      ? [
          "جزئیات قطعی برق",
          `تاریخ: ${fmtNum(b.outage_date)}${b.weekday ? ` (${b.weekday})` : ""}`,
          `شروع: ${fmtNum(b.outage_time)}`,
        ]
      : [
          "Blackout Details",
          `Date: ${b.outage_date}${b.weekday ? ` (${b.weekday})` : ""}`,
          `Start: ${b.outage_time}`,
        ];
    if (b.outage_stop_time) lines.push(`${isFa ? "پایان:" : "Stop:"} ${isFa ? fmtNum(b.outage_stop_time) : b.outage_stop_time}`);
    if (b.reason_outage) lines.push(`${isFa ? "علت:" : "Reason:"} ${b.reason_outage}`);
    if (b.address) lines.push(`${isFa ? "آدرس:" : "Address:"} ${b.address}`);
    if (b.registrar) lines.push(`${isFa ? "ثبت‌کننده:" : "Registrar:"} ${b.registrar}`);
    navigator.clipboard.writeText(lines.join("\n"));
    el("status-text").textContent = t().copied;
  });
}

let autoRefreshTimer = null;
function setupAutoRefresh() {
  if (autoRefreshTimer) clearInterval(autoRefreshTimer);
  const mins = state.bootstrap?.config?.auto_check_interval || 60;
  autoRefreshTimer = setInterval(() => doRefresh(), mins * 60 * 1000);
}

async function refreshToday() {
  try {
    const info = await invoke("get_today_info");
    el("today-label").textContent = `${info.weekday}, ${fmtNum(info.jalali)}`;
    const calHint = state.lang === "fa" ? "برای مشاهده تقویم قطعی‌ها کلیک کنید" : "Click to open blackout calendar";
    el("today-label").title = `${info.weekday}, ${info.jalali} (${info.gregorian})\n${calHint}`;
  } catch (_) {}
}

async function doRefresh() {
  const btn = el("btn-refresh");
  btn.disabled = true;
  state.statusMode = "custom"; el("status-text").textContent = t().fetching;
  try {
    const res = await invoke("refresh_all");
    if (res.token_expired) {
      setStatus(false, t().sessionExpired);
      openLoginModal();
      return;
    }
    state.bootstrap.config.bills = res.bills;
    state.viewsByBill = res.by_bill;
    refreshToday();
  renderBillsDropdown();
    renderActiveViews();

    const nowDate = new Date();
    state.lastRefreshDate = nowDate;
    const now = formatTimeForLang(nowDate, state.lang);
    state.lastRefreshText = now;
    state.lastRefreshAtMs = Date.now();
    if (res.errors && res.errors.length > 0) {
      setStatus(false, `${res.errors[0]}`);
      showErrorModal(
        state.lang === "fa" ? "خطا در دریافت اطلاعات" : "Error Fetching Data",
        res.errors.join("\n")
      );
    } else {
      state.statusMode = "lastUpdate"; setStatus(true, `${t().lastUpdate} ${now}`);
    }
  } catch (err) {
    setStatus(false, `${err}`);
    showErrorModal(
      state.lang === "fa" ? "خطا در دریافت اطلاعات" : "Error Fetching Data",
      String(err)
    );
  } finally {
    btn.disabled = false;
  }
}

function setStatus(online, text) {
  const dot = el("status-dot");
  dot.className = `status-dot ${online ? "online" : "offline"}`;
  dot.title = online ? (state.lang === "fa" ? "متصل" : "Online") : (state.lang === "fa" ? "آفلاین / خطا" : "Offline / Error");
  el("status-text").textContent = text;
}

function renderBillsDropdown() {
  const sel = el("bill-select");
  const prev = state.currentBillId;
  const bills = state.bootstrap?.config?.bills || [];
  const dict = t();
  sel.innerHTML = "";

  const addOpt = (val, text) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = text;
    sel.appendChild(opt);
  };

  if (bills.length > 1) addOpt("__all__", dict.allBills);
  for (const b of bills) {
    const label = b.label
      ? `${b.label}${b.city ? ` (${b.city})` : ""} - ${b.bill_id}`
      : b.bill_id;
    addOpt(b.bill_id, label);
  }
  addOpt("__others__", dict.others);

  if ([...sel.options].some((o) => o.value === prev)) {
    sel.value = prev;
  } else if (sel.options.length > 0) {
    sel.selectedIndex = 0;
    state.currentBillId = sel.value;
  }
}

function renderActiveViews() {
  const view = state.viewsByBill[state.currentBillId] || { current: [], planned: [], history: [] };
  renderPlannedFiltered(view.planned);
  renderBlackoutTable("table-current", view.current);
  renderHistoryFiltered(view.history);
  renderPrediction(view.history);
  renderStatistics(view.history);
  renderHeatmap(view.history);
  computeNextBlackout();
  probeBillDetailsAvailability();
}

const BASE_BLACKOUT_COL_KEYS = [
  "outage_date",
  "weekday",
  "outage_time",
  "outage_stop_time",
  "reason_outage",
  "reg_date",
  "registrar",
  "outage_number",
  "address",
];

function billDisplayName(billId) {
  if (!billId) return "—";
  const b = (state.bootstrap?.config?.bills || []).find((x) => x.bill_id === billId);
  return b ? (b.label || b.bill_id) : billId;
}

function normalizeSearchQuery(val) {
  return String(val || "")
    .trim()
    .toLowerCase()
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

function filterBlackoutRows(rows, q) {
  if (!q) return rows || [];
  return (rows || []).filter((r) => {
    const lbl = billDisplayName(r.bill_id).toLowerCase();
    return (
      (r.outage_date || "").toLowerCase().includes(q) ||
      (r.weekday || "").toLowerCase().includes(q) ||
      (r.reason_outage || "").toLowerCase().includes(q) ||
      (r.registrar || "").toLowerCase().includes(q) ||
      (r.outage_number || "").toLowerCase().includes(q) ||
      (r.address || "").toLowerCase().includes(q) ||
      lbl.includes(q)
    );
  });
}

function renderPlannedFiltered(rows) {
  renderBlackoutTable("table-planned", filterBlackoutRows(rows, state.plannedQuery));
}

function renderHistoryFiltered(rows) {
  renderBlackoutTable("table-history", filterBlackoutRows(rows, state.historyQuery));
}

function renderBlackoutTable(tableId, rows) {
  const table = el(tableId);
  const dict = t();
  const showBillCol = state.currentBillId === "__all__";
  const hasRegDate = rows.some((r) => String(r.reg_date || "").trim() !== "");
  const hasRegistrar = rows.some((r) => String(r.registrar || "").trim() !== "");
  let colKeys = showBillCol
    ? ["outage_date", "weekday", "bill_label", ...BASE_BLACKOUT_COL_KEYS.slice(2)]
    : [...BASE_BLACKOUT_COL_KEYS];
  if (!hasRegDate) colKeys = colKeys.filter((k) => k !== "reg_date");
  if (!hasRegistrar) colKeys = colKeys.filter((k) => k !== "registrar");

  const enriched = rows.map((r) => ({ ...r, bill_label: billDisplayName(r.bill_id) }));
  const defaultDir = tableId === "table-history" ? -1 : 1;
  const sort = state.sortState[tableId] || { key: "outage_date", dir: defaultDir };
  const sorted = [...enriched].sort((a, b) => {
    const av = String(a[sort.key] || "");
    const bv = String(b[sort.key] || "");
    const cmp = av.localeCompare(bv);
    if (cmp !== 0) return cmp * sort.dir;
    if (sort.key === "outage_date") {
      return String(a.outage_time || "").localeCompare(String(b.outage_time || "")) * sort.dir;
    }
    return 0;
  });

  let html = "<thead><tr>";
  for (const k of colKeys) {
    const arrow = sort.key === k ? (sort.dir === 1 ? " ▲" : " ▼") : "";
    html += `<th data-col="${k}">${dict.cols[k]}${arrow}</th>`;
  }
  html += "</tr></thead><tbody>";

  if (sorted.length === 0) {
    html += `<tr><td colspan="${colKeys.length}" class="empty-state">${dict.noBlackouts}</td></tr>`;
  } else {
    const now = Date.now();
    for (let i = 0; i < sorted.length; i++) {
      const r = sorted[i];
      const isPastInHistory =
        tableId === "table-history" &&
        r.start_epoch_ms != null &&
        r.start_epoch_ms + (r.duration_minutes || 0) * 60000 < now;
      const rowClass = r.is_today && !isPastInHistory ? "today-row" : "";
      html += `<tr class="${rowClass}" data-idx="${i}">`;
      for (const k of colKeys) {
        const rawVal = r[k] || "";
        const dispVal = ("outage_date outage_time outage_stop_time reg_date outage_number".includes(k)) ? fmtNum(rawVal) : rawVal;
        const val = escapeHtml(dispVal);
        html += `<td title="${val}">${val}</td>`;
      }
      html += "</tr>";
    }
  }
  html += "</tbody>";
  table.innerHTML = html;

  table.querySelectorAll("th").forEach((th) => {
    th.addEventListener("click", () => {
      const k = th.dataset.col;
      const cur = state.sortState[tableId];
      const dir = cur && cur.key === k ? -cur.dir : 1;
      state.sortState[tableId] = { key: k, dir };
      renderBlackoutTable(tableId, rows);
    });
  });

  table.querySelectorAll("tbody tr[data-idx]").forEach((tr) => {
    tr.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      state.ctxTarget = sorted[Number(tr.dataset.idx)];
      const menu = el("context-menu");
      menu.classList.remove("hidden");
      const rect = menu.getBoundingClientRect();
      const left = Math.min(e.clientX, Math.max(4, window.innerWidth - rect.width - 4));
      const top = Math.min(e.clientY, Math.max(4, window.innerHeight - rect.height - 4));
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
    });
  });
}

function computeNextBlackout() {
  const now = Date.now();
  const view = state.viewsByBill["__all__"] || state.viewsByBill[state.currentBillId];
  const allEntries = [...(view?.planned || []), ...(view?.current || [])].filter((b) => b.start_epoch_ms);

  const active = allEntries
    .filter((b) => {
      const endMs = b.start_epoch_ms + (b.duration_minutes || 120) * 60000;
      return b.start_epoch_ms <= now && now < endMs;
    })
    .sort((a, b) => a.start_epoch_ms - b.start_epoch_ms)[0];

  if (active) {
    state.activeBlackoutEndMs = active.start_epoch_ms + (active.duration_minutes || 120) * 60000;
    state.nextBlackoutEpochMs = active.start_epoch_ms;
    state.nextBlackoutBillId = active.bill_id || null;
    updateCountdown();
    return;
  }

  state.activeBlackoutEndMs = null;
  const candidates = allEntries
    .filter((b) => b.start_epoch_ms > now)
    .sort((a, b) => a.start_epoch_ms - b.start_epoch_ms);

  const nextObj = candidates[0] || null;
  const next = nextObj?.start_epoch_ms || null;
  if (next !== state.nextBlackoutEpochMs) {
    state.nextBlackoutEpochMs = next;
    state.nextBlackoutBillId = nextObj?.bill_id || null;
    state.firedReminders.clear();
  }
  updateCountdown();
}

function updateCountdown() {
  const dict = t();
  const syncTrayTip = (tip, force = false) => {
    const full = `Barghe Maa — ${tip}`;
    const nowMs = Date.now();
    if (full !== state.lastTrayTip && (force || nowMs - state.lastTrayTipAt >= 5000)) {
      state.lastTrayTip = full;
      state.lastTrayTipAt = nowMs;
      invoke("set_tray_tooltip", { text: full }).catch(() => {});
    }
  };
  if (!state.nextBlackoutEpochMs) {
    el("countdown-label").textContent = dict.noUpcoming;
    syncTrayTip(dict.noUpcoming, true);
    return;
  }
  const now = Date.now();
  const diffSec = Math.floor((state.nextBlackoutEpochMs - now) / 1000);
  if (diffSec <= 0) {
    if (state.activeBlackoutEndMs && now >= state.activeBlackoutEndMs) {
      computeNextBlackout();
      return;
    }
    el("countdown-label").textContent = dict.inProgress;
    syncTrayTip(dict.inProgress, true);
    return;
  }
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  const cntText = fmtNum(`${dict.nextIn} ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
  el("countdown-label").textContent = cntText;
  syncTrayTip(cntText, false);
}

function gregorianToJalaliStr(d) {
  const gy = d.getFullYear(), gm = d.getMonth() + 1, gd = d.getDate();
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) { jy += Math.floor((days - 1) / 365); days = (days - 1) % 365; }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = days < 186 ? 1 + (days % 31) : 1 + ((days - 186) % 30);
  return `${jy}/${String(jm).padStart(2, "0")}/${String(jd).padStart(2, "0")}`;
}

function nextOccurrenceForPattern(wIdxFa, hour) {
  const now = new Date();
  const todayWIdx = (now.getDay() + 1) % 7;
  let daysAhead = (wIdxFa - todayWIdx + 7) % 7;
  const cand = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead, hour, 0, 0, 0);
  if (cand.getTime() <= now.getTime()) {
    cand.setDate(cand.getDate() + 7);
  }
  return cand;
}

function renderPrediction(history) {
  const dict = t();
  const isFa = state.lang === "fa";
  const summaryEl = el("prediction-summary");
  const table = el("table-prediction");
  const limit = state.bootstrap?.config?.prediction_history_limit || 0;
  const slice = limit > 0 ? (history || []).slice(-limit) : (history || []);

  if (slice.length === 0) {
    summaryEl.textContent = dict.predEmpty;
    table.innerHTML = "";
    return;
  }

  const nowMs = Date.now();
  const halfLifeMs = 21 * 86400000; // 21-day exponential recency decay
  const patterns = new Map();

  for (const b of slice) {
    if (!b.weekday || !b.outage_time) continue;
    const wIdx = WEEKDAYS_FA.indexOf(b.weekday);
    const hour = parseInt(b.outage_time.split(":")[0], 10);
    if (wIdx < 0 || Number.isNaN(hour)) continue;
    const key = `${wIdx}|${hour}`;
    if (!patterns.has(key)) {
      patterns.set(key, { wIdx, weekday: b.weekday, hour, count: 0, weight: 0, durations: [] });
    }
    const p = patterns.get(key);
    p.count += 1;
    const ageMs = b.start_epoch_ms ? Math.max(0, nowMs - b.start_epoch_ms) : halfLifeMs;
    p.weight += Math.exp((-ageMs / halfLifeMs) * Math.LN2);
    if (b.duration_minutes != null) p.durations.push(b.duration_minutes);
  }

  const list = [...patterns.values()]
    .map((p) => {
      const nextDate = nextOccurrenceForPattern(p.wIdx, p.hour);
      return {
        ...p,
        nextMs: nextDate.getTime(),
        nextJalali: gregorianToJalaliStr(nextDate),
      };
    })
    .sort((a, b) => b.weight - a.weight || a.nextMs - b.nextMs);

  const maxWeight = list[0]?.weight || 1;
  const top = list[0];
  if (top) {
    const topHour = `${String(top.hour).padStart(2, "0")}:00`;
    summaryEl.innerHTML = fmtNum(`<strong>${dict.predMostLikely}</strong> ${top.weekday} (${top.nextJalali}) — <strong>${topHour}</strong> (${top.count} ${dict.predOccurrences})`);
  }

  let html = `<thead><tr>${dict.predCols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>`;
  for (const p of list.slice(0, 20)) {
    const avgDur = p.durations.length
      ? `${Math.round(p.durations.reduce((a, c) => a + c, 0) / p.durations.length)} ${dict.minUnit}`
      : "—";
    const confPct = Math.min(96, Math.round((p.weight / maxWeight) * 80 + Math.min(p.count, 5) * 3));
    const winStr = `${String(p.hour).padStart(2, "0")}:00 – ${String((p.hour + 1) % 24).padStart(2, "0")}:00`;
    html += `<tr><td>${p.weekday}</td><td>${fmtNum(winStr)}</td><td>${fmtNum(p.nextJalali)}</td><td>${fmtNum(p.count)}</td><td>${fmtNum(avgDur)}</td><td>${fmtNum(confPct)}%</td></tr>`;
  }
  html += "</tbody>";
  table.innerHTML = html;
}

function renderStatistics(history) {
  const dict = t();
  const cards = el("stats-cards");
  const details = el("stats-details");
  if (!history || history.length === 0) {
    cards.innerHTML = `<div class="stat-card"><div class="stat-val">0</div><div class="stat-lbl">${dict.statTotal}</div></div>`;
    details.innerHTML = "";
    return;
  }

  const totalMins = history.reduce((sum, b) => sum + (b.duration_minutes || 0), 0);
  const withDur = history.filter((b) => b.duration_minutes != null).length;
  const avgMins = withDur ? Math.round(totalMins / withDur) : 0;

  const wdayCounts = {};
  const hourCounts = {};
  for (const b of history) {
    if (b.weekday) wdayCounts[b.weekday] = (wdayCounts[b.weekday] || 0) + 1;
    if (b.outage_time) {
      const h = b.outage_time.split(":")[0].padStart(2, "0") + ":00";
      hourCounts[h] = (hourCounts[h] || 0) + 1;
    }
  }
  const topDays = Object.entries(wdayCounts).sort((a, b) => b[1] - a[1]);
  const topHours = Object.entries(hourCounts).sort((a, b) => b[1] - a[1]);

  cards.innerHTML = `
    <div class="stat-card"><div class="stat-val">${fmtNum(history.length)}</div><div class="stat-lbl">${dict.statTotal}</div></div>
    <div class="stat-card"><div class="stat-val">${fmtNum((totalMins / 60).toFixed(1))} ${dict.hourUnit}</div><div class="stat-lbl">${dict.statDuration}</div></div>
    <div class="stat-card"><div class="stat-val">${fmtNum(avgMins)} ${dict.minUnit}</div><div class="stat-lbl">${dict.statAvg}</div></div>
    <div class="stat-card"><div class="stat-val">${topDays[0]?.[0] || "—"}</div><div class="stat-lbl">${dict.statMost}</div></div>
  `;

  const makeBars = (title, items) => {
    const max = items[0]?.[1] || 1;
    return `<div class="stats-box"><h4>${title}</h4>${items
      .slice(0, 5)
      .map(
        ([k, v]) =>
          `<div class="bar-row"><span class="bar-label">${k}</span><div class="bar-track"><div class="bar-fill" style="width:${(v / max) * 100}%"></div></div><span>${fmtNum(v)}</span></div>`
      )
      .join("")}</div>`;
  };
  details.innerHTML = makeBars(dict.statTopDays, topDays) + makeBars(dict.statTopHours, topHours);
}

function renderHeatmap(history) {
  const dict = t();
  const grid = el("heatmap-grid");
  const matrix = Array.from({ length: 7 }, () => Array(24).fill(0));
  let maxVal = 0;

  for (const b of history || []) {
    const wIdx = WEEKDAYS_FA.indexOf(b.weekday);
    const hour = parseInt((b.outage_time || "").split(":")[0], 10);
    if (wIdx >= 0 && hour >= 0 && hour < 24) {
      matrix[wIdx][hour] += 1;
      if (matrix[wIdx][hour] > maxVal) maxVal = matrix[wIdx][hour];
    }
  }

  let html = "<div></div>";
  for (let h = 0; h < 24; h++) html += `<div class="hm-head">${fmtNum(h)}</div>`;

  for (let w = 0; w < 7; w++) {
    html += `<div class="hm-row-label">${WEEKDAYS_FA[w]}</div>`;
    for (let h = 0; h < 24; h++) {
      const val = matrix[w][h];
      const bg = heatColor(val, maxVal);
      html += `<div class="hm-cell" style="background:${bg}" title="${WEEKDAYS_FA[w]} ${h}:00 — ${val} ${dict.hmUnit}">${val > 0 ? fmtNum(val) : ""}</div>`;
    }
  }
  grid.innerHTML = html;
}

function heatColor(val, max) {
  if (val === 0 || max === 0) return "var(--surface-alt)";
  const r = val / max;
  if (r < 0.25) return "#22c55e";
  if (r < 0.5) return "#eab308";
  if (r < 0.75) return "#f97316";
  return "#ef4444";
}

const JALALI_MONTHS_FA = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const JALALI_MONTHS_EN = ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"];

function gregorianToJalaliParts(d) {
  const gy = d.getFullYear(), gm = d.getMonth() + 1, gd = d.getDate();
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) { jy += Math.floor((days - 1) / 365); days = (days - 1) % 365; }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = days < 186 ? 1 + (days % 31) : 1 + ((days - 186) % 30);
  return { jy, jm, jd };
}

function jalaliToGregorianDate(jy, jm, jd) {
  let y = jy + 1595;
  let days = -355668 + 365 * y + Math.floor(y / 33) * 8 + Math.floor(((y % 33) + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) { days -= 1; gy += 100 * Math.floor(days / 36524); days %= 36524; if (days >= 365) days += 1; }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) { gy += Math.floor((days - 1) / 365); days = (days - 1) % 365; }
  let gd = days + 1;
  const sal = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 1;
  while (gm <= 12 && gd > sal[gm]) { gd -= sal[gm]; gm++; }
  return new Date(gy, gm - 1, gd);
}

function jalaliMonthLength(jy, jm) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  const g30 = jalaliToGregorianDate(jy, 12, 30);
  const back = gregorianToJalaliParts(g30);
  return back.jy === jy && back.jm === 12 && back.jd === 30 ? 30 : 29;
}

function normalizeJalaliKey(dateStr) {
  const m = String(dateStr || "").trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (!m) return "";
  return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
}

function openCalendarModal() {
  const isFa = state.lang === "fa";
  const todayParts = gregorianToJalaliParts(new Date());
  const todayKey = normalizeJalaliKey(`${todayParts.jy}-${todayParts.jm}-${todayParts.jd}`);
  let viewYear = todayParts.jy;
  let viewMonth = todayParts.jm;
  let selectedKey = todayKey;

  const view = state.viewsByBill[state.currentBillId] || { current: [], planned: [], history: [] };
  const byDate = new Map();
  const seenKeys = new Set();

  const addEntry = (item, kind) => {
    const dKey = normalizeJalaliKey(item.outage_date);
    if (!dKey) return;
    const dedup = `${dKey}|${item.outage_time}|${item.outage_stop_time}|${item.bill_id}`;
    if (seenKeys.has(dedup)) return;
    seenKeys.add(dedup);
    if (!byDate.has(dKey)) byDate.set(dKey, []);
    byDate.get(dKey).push({ ...item, _kind: kind });
  };

  for (const x of view.current || []) addEntry(x, "planned");
  for (const x of view.planned || []) addEntry(x, "planned");
  for (const x of view.history || []) addEntry(x, "history");

  openModal(isFa ? "تقویم قطعی‌های برق" : "Blackout Calendar", `<div id="cal-modal-root" style="display:flex;flex-direction:column;gap:10px"></div>`);

  const renderCal = () => {
    const root = el("cal-modal-root");
    if (!root) return;
    const monthNames = isFa ? JALALI_MONTHS_FA : JALALI_MONTHS_EN;
    const daysInMonth = jalaliMonthLength(viewYear, viewMonth);
    const firstWday = (jalaliToGregorianDate(viewYear, viewMonth, 1).getDay() + 1) % 7;

    let monthCount = 0;
    let monthMins = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const k = normalizeJalaliKey(`${viewYear}-${viewMonth}-${d}`);
      const list = byDate.get(k) || [];
      monthCount += list.length;
      for (const item of list) monthMins += item.duration_minutes || 0;
    }

    const wdaysHtml = WEEKDAYS_FA.map((w) => `<div class="cal-wday">${w}</div>`).join("");
    let cellsHtml = "";
    for (let i = 0; i < firstWday; i++) cellsHtml += `<div></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const k = normalizeJalaliKey(`${viewYear}-${viewMonth}-${d}`);
      const list = byDate.get(k) || [];
      const hasPlanned = list.some((x) => x._kind === "planned");
      const hasHist = list.some((x) => x._kind === "history");
      const cls = [
        "cal-day",
        k === todayKey ? "is-today" : "",
        k === selectedKey ? "is-selected" : "",
      ].filter(Boolean).join(" ");
      const dots = (hasPlanned || hasHist)
        ? `<div class="cal-dots">${hasPlanned ? '<span class="cal-dot planned"></span>' : ""}${hasHist ? '<span class="cal-dot history"></span>' : ""}</div>`
        : "";
      cellsHtml += `<button class="${cls}" data-k="${k}"><span>${fmtNum(d)}</span>${dots}</button>`;
    }

    const dayEntries = (byDate.get(selectedKey) || []).sort((a, b) => String(a.outage_time || "").localeCompare(String(b.outage_time || "")));
    const selDisplay = fmtNum(selectedKey.replace(/-/g, "/"));
    const dayHtml = dayEntries.length
      ? dayEntries.map((item) => {
          const timeStr = fmtNum(`${item.outage_time || ""}${item.outage_stop_time ? ` – ${item.outage_stop_time}` : ""}`);
          const billStr = billDisplayName(item.bill_id);
          const meta = [billStr, item.reason_outage, item.address].filter(Boolean).join(" • ");
          const dotCls = item._kind === "planned" ? "planned" : "history";
          const kindLbl = item._kind === "planned" ? (isFa ? "پیش‌رو" : "Upcoming") : (isFa ? "تاریخچه" : "History");
          return `<div class="cal-item"><div><div class="row-gap" style="gap:6px"><span class="cal-dot ${dotCls}"></span><strong>${timeStr}</strong> <span class="settings-hint">(${kindLbl})</span></div><div class="settings-hint">${escapeHtml(meta)}</div></div></div>`;
        }).join("")
      : `<div class="settings-hint">${isFa ? "قطعی برای این تاریخ ثبت نشده است." : "No blackouts recorded on this date."}</div>`;

    const summaryText = isFa
      ? `این ماه: ${fmtNum(monthCount)} قطعی • ${fmtNum((monthMins / 60).toFixed(1))} ساعت`
      : `This month: ${monthCount} outages • ${(monthMins / 60).toFixed(1)}h total`;

    root.innerHTML = `
      <div class="cal-header">
        <div class="row-gap">
          <button id="cal-prev" class="icon-btn" dir="ltr" title="${isFa ? "ماه قبل" : "Previous month"}">${isFa ? "›" : "‹"}</button>
          <button id="cal-today" class="btn">${isFa ? "امروز" : "Today"}</button>
          <button id="cal-next" class="icon-btn" dir="ltr" title="${isFa ? "ماه بعد" : "Next month"}">${isFa ? "‹" : "›"}</button>
        </div>
        <div class="cal-title">${monthNames[viewMonth - 1]} ${fmtNum(viewYear)}</div>
      </div>
      <div class="cal-summary">
        <span>${summaryText}</span>
        <div class="cal-legend">
          <span class="cal-legend-item"><span class="cal-dot planned"></span><span>${isFa ? "پیش‌رو" : "Upcoming"}</span></span>
          <span class="cal-legend-item"><span class="cal-dot history"></span><span>${isFa ? "تاریخچه" : "History"}</span></span>
        </div>
      </div>
      <div class="cal-grid">${wdaysHtml}${cellsHtml}</div>
      <div class="cal-details">
        <strong>${isFa ? "قطعی‌های" : "Blackouts on"} ${selDisplay}:</strong>
        ${dayHtml}
      </div>
    `;

    el("cal-prev").addEventListener("click", () => {
      viewMonth -= 1;
      if (viewMonth < 1) { viewMonth = 12; viewYear -= 1; }
      renderCal();
    });
    el("cal-next").addEventListener("click", () => {
      viewMonth += 1;
      if (viewMonth > 12) { viewMonth = 1; viewYear += 1; }
      renderCal();
    });
    el("cal-today").addEventListener("click", () => {
      viewYear = todayParts.jy;
      viewMonth = todayParts.jm;
      selectedKey = todayKey;
      renderCal();
    });
    root.querySelectorAll(".cal-day").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedKey = btn.dataset.k;
        renderCal();
      });
    });
  };

  renderCal();
}

function openModal(title, html) {
  state.onModalCancel = null;
  el("modal-title").textContent = title;
  el("modal-body").innerHTML = html;
  el("modal-backdrop").classList.remove("hidden");
}

function showConfirmModal(title, message, onConfirm, onCancel = null, danger = true) {
  const isFa = state.lang === "fa";
  openModal(
    title,
    `
    <p style="font-size:13px;line-height:1.6;color:var(--text)">${escapeHtml(message)}</p>
    <div class="row-gap" style="justify-content:flex-end">
      <button id="btn-confirm-cancel" class="btn">${isFa ? "انصراف" : "Cancel"}</button>
      <button id="btn-confirm-ok" class="btn ${danger ? "btn-danger" : "btn-primary"}">${isFa ? "تایید" : "Confirm"}</button>
    </div>
    `
  );
  el("btn-confirm-cancel").addEventListener("click", () => {
    if (onCancel) onCancel();
    else closeModal();
  });
  el("btn-confirm-ok").addEventListener("click", () => onConfirm());
}

function showPromptModal(title, label, initialValue, onSubmit, onCancel = null) {
  const isFa = state.lang === "fa";
  openModal(
    title,
    `
    <div class="form-group">
      <label>${escapeHtml(label)}</label>
      <input id="prompt-modal-input" class="form-input" value="${escapeHtml(initialValue || "")}" />
    </div>
    <div class="row-gap" style="justify-content:flex-end">
      <button id="btn-prompt-cancel" class="btn">${isFa ? "انصراف" : "Cancel"}</button>
      <button id="btn-prompt-ok" class="btn btn-primary">${isFa ? "ذخیره" : "Save"}</button>
    </div>
    `
  );
  const inp = el("prompt-modal-input");
  inp.focus();
  inp.select();
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") onSubmit(inp.value);
  });
  el("btn-prompt-cancel").addEventListener("click", () => {
    if (onCancel) onCancel();
    else closeModal();
  });
  el("btn-prompt-ok").addEventListener("click", () => onSubmit(inp.value));
}

function showErrorModal(title, message) {
  const isFa = state.lang === "fa";
  openModal(
    title || (isFa ? "خطا" : "Error"),
    `
    <div style="background:rgba(220,38,38,0.08);border:1px solid var(--danger);border-radius:8px;padding:12px;color:var(--text);white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.5">${escapeHtml(message)}</div>
    <div class="row-gap" style="justify-content:flex-end">
      <button id="btn-err-ok" class="btn btn-primary">${isFa ? "تایید" : "OK"}</button>
    </div>
    `
  );
  el("btn-err-ok").addEventListener("click", closeModal);
}

function closeModal() {
  el("modal-backdrop").classList.add("hidden");
  if (typeof state.onModalCancel === "function") {
    const fn = state.onModalCancel;
    state.onModalCancel = null;
    fn();
  }
}

let _probeSeq = 0;
async function probeBillDetailsAvailability() {
  const btn = el("btn-info");
  if (!btn) return;
  const bills = state.bootstrap?.config?.bills || [];
  if (!bills.length || !state.bootstrap?.has_credentials) {
    btn.classList.add("hidden");
    return;
  }

  const candidates = (state.currentBillId === "__all__" || state.currentBillId === "__others__")
    ? bills.map((b) => b.bill_id)
    : [state.currentBillId];

  if (candidates.some((id) => state.billDetailsCache[id])) {
    btn.classList.remove("hidden");
    return;
  }

  btn.classList.add("hidden");
  const seq = ++_probeSeq;
  for (const billId of candidates) {
    if (!billId || seq !== _probeSeq) return;
    try {
      const data = await invoke("get_power_bill_data", { billId });
      if (seq !== _probeSeq) return;
      if (data && typeof data === "object" && Object.keys(data).length > 0) {
        state.billDetailsCache[billId] = data;
        btn.classList.remove("hidden");
        return;
      }
    } catch (_) {
      // Try next bill if in All Bills mode.
    }
  }
  if (seq === _probeSeq) btn.classList.add("hidden");
}

function formatBillDetailsRows(data, isFa) {
  const rows = [];
  const add = (enLbl, faLbl, val, highlight = false) => {
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      rows.push({ label: isFa ? faLbl : enLbl, value: String(val), highlight });
    }
  };
  const fullName = `${(data.customer_name || "").trim()} ${(data.customer_family || "").trim()}`.trim();
  add("Customer", "نام مشترک", fullName);
  add("City / Company", "شرکت توزیع / شهر", data.company_name);
  add("District", "منطقه", data.city);
  add("Address", "آدرس", data.service_add);
  add("Tariff", "تعرفه", data.tariff_type_name);
  if (data.total_use) add("Total Usage", "مصرف کل", `${data.total_use} ${isFa ? "کیلووات‌ساعت" : "kWh"}`);
  if (data.avg_usage_step) add("Avg Usage Step", "میانگین مصرف", `${data.avg_usage_step} ${isFa ? "کیلووات‌ساعت" : "kWh"}`);
  const debt = Number(data.total_bill_debt || 0);
  if (debt > 0) {
    add("Unpaid Balance", "بدهی پرداخت‌نشده", `${debt.toLocaleString()} ${isFa ? "ریال" : "IRR"}`, true);
  } else {
    add("Unpaid Balance", "وضعیت بدهی", isFa ? "۰ (پرداخت شده)" : "0 (paid)");
  }
  add("Payment Deadline", "مهلت پرداخت", data.payment_dead_line);
  add("Meter Serial", "شماره سریال کنتور", data.serial_number);
  if (data.amper) add("Amperage", "آمپر", `${data.amper} ${isFa ? "آمپر" : "A"}`);
  if (data.Phase) add("Phase", "فاز", data.Phase);
  if (data.voltage_type) add("Voltage Type", "نوع ولتاژ", data.voltage_type);
  add("Company Address", "آدرس اداره برق", data.company_address);
  add("Company Phone", "تلفن اداره برق", data.company_phone);
  add("Usage Pattern", "الگوی مصرف", data.pattern_message);
  add("Bill ID", "شناسه قبض", data.bill_identifier);

  const knownKeys = new Set([
    "customer_name", "customer_family", "company_name", "city", "service_add",
    "tariff_type_name", "total_use", "avg_usage_step", "total_bill_debt",
    "payment_dead_line", "serial_number", "amper", "Phase", "voltage_type",
    "company_address", "company_phone", "pattern_message", "bill_identifier",
  ]);
  for (const [k, v] of Object.entries(data)) {
    if (!knownKeys.has(k) && v !== null && v !== undefined && String(v).trim() !== "") {
      rows.push({ label: k, value: String(v), highlight: false });
    }
  }
  return rows;
}

async function openBillInfoModal() {
  const dict = t();
  const isFa = state.lang === "fa";
  const bills = state.bootstrap?.config?.bills || [];
  let billId = state.currentBillId;
  const showBillPicker = (billId === "__all__" || billId === "__others__") && bills.length > 1;
  if (billId === "__all__" || billId === "__others__") billId = (bills.find((b) => state.billDetailsCache[b.bill_id]) || bills[0])?.bill_id || "";
  if (!billId) {
    openModal(dict.billDetails, `<p>${dict.noBill}</p>`);
    return;
  }

  const pickerHtml = showBillPicker
    ? `<div class="row-gap"><label><strong>${dict.billLabel}</strong></label><select id="info-bill-pick" class="form-input" style="flex:1">${bills.map((b) => `<option value="${escapeHtml(b.bill_id)}" ${b.bill_id === billId ? "selected" : ""}>${escapeHtml(b.label || b.bill_id)}</option>`).join("")}</select></div>`
    : "";

  openModal(dict.billDetails, `${pickerHtml}<div id="info-table-wrap"><p>${dict.loading}</p></div>`);

  const loadForBill = async (targetId) => {
    const wrap = el("info-table-wrap");
    if (!wrap) return;
    let data = state.billDetailsCache[targetId];
    if (!data) {
      wrap.innerHTML = `<p>${dict.loading}</p>`;
      try {
        data = await invoke("get_power_bill_data", { billId: targetId });
        state.billDetailsCache[targetId] = data;
      } catch (err) {
        wrap.innerHTML = `<p style="color:var(--danger)">${escapeHtml(String(err))}</p>`;
        return;
      }
    }
    const rows = formatBillDetailsRows(data, isFa)
      .map((r) => `<tr${r.highlight ? ' style="background:rgba(220,38,38,0.12);color:var(--danger);font-weight:700"' : ""}><td><strong>${escapeHtml(r.label)}</strong></td><td>${escapeHtml(r.value)}</td></tr>`)
      .join("");
    wrap.innerHTML = `<div class="table-wrap"><table class="data-table"><tbody>${rows}</tbody></table></div>`;
  };

  if (showBillPicker && el("info-bill-pick")) {
    el("info-bill-pick").addEventListener("change", (e) => loadForBill(e.target.value));
  }
  await loadForBill(billId);
}

function openLoginModal() {
  const dict = t();
  openModal(
    dict.signInTitle,
    `
    <div class="form-group">
      <label>${dict.mobileLbl}</label>
      <div class="row-gap">
        <input id="login-mobile" class="form-input" style="flex:1" placeholder="09123456789" value="${escapeHtml(state.bootstrap?.config?.mobile_number || "")}" />
        <button id="btn-send-otp" class="btn btn-primary">${dict.sendSms}</button>
      </div>
    </div>
    <div class="form-group">
      <label>${dict.codeLbl}</label>
      <div class="row-gap">
        <input id="login-code" class="form-input" style="flex:1" placeholder="12345" />
        <button id="btn-verify-otp" class="btn btn-primary">${dict.verifySignIn}</button>
      </div>
    </div>
    <div id="login-msg" style="font-size:12px;color:var(--text-muted)"></div>
    <div class="settings-section">
      <strong>${dict.orManual}</strong>
      <div class="row-gap">
        <input id="manual-bill" class="form-input" style="flex:1" placeholder="Bill ID" />
        <button id="btn-help-bill" class="icon-btn" title="How to find Bill ID">?</button>
      </div>
      <div class="row-gap">
        <input id="manual-token" class="form-input" style="flex:1" placeholder="Bearer Token" />
        <button id="btn-help-token" class="icon-btn" title="How to obtain Token">?</button>
      </div>
      <button id="btn-manual-save" class="btn">${dict.saveManual}</button>
    </div>
  `
  );

  el("btn-send-otp").addEventListener("click", async () => {
    const mobile = el("login-mobile").value.trim();
    el("login-msg").textContent = dict.loading;
    try {
      await invoke("send_otp", { mobile });
      el("login-msg").textContent = state.lang === "fa" ? "پیامک ارسال شد!" : "SMS sent!";
    } catch (err) {
      el("login-msg").textContent = `${state.lang === "fa" ? "خطا:" : "Error:"} ${err}`;
    }
  });

  el("btn-verify-otp").addEventListener("click", async () => {
    const mobile = el("login-mobile").value.trim();
    const code = el("login-code").value.trim();
    el("login-msg").textContent = dict.loading;
    try {
      state.bootstrap = await invoke("verify_otp", { mobile, code });
      closeModal();
      checkTokenExpirationWarning();
      refreshToday();
  renderBillsDropdown();
      await doRefresh();
      setupAutoRefresh();
    if (state.bootstrap?.config?.auto_check_updates !== false) {
      setTimeout(silentUpdateCheck, 3000);
    }
    } catch (err) {
      el("login-msg").textContent = `${state.lang === "fa" ? "خطا:" : "Error:"} ${err}`;
    }
  });

  const showHelpModal = (title, infoText, code) => {
    const isFa = state.lang === "fa";
    openModal(
      title,
      `
      <p style="font-size:13px;line-height:1.6;color:var(--text-muted)">${escapeHtml(infoText)}</p>
      <div><a href="#" id="help-open-url" style="color:var(--accent);font-weight:600">https://ios.bargheman.com/</a></div>
      <textarea readonly class="form-input" style="height:76px;font-family:Consolas,monospace;font-size:12px;resize:none" dir="ltr">${escapeHtml(code)}</textarea>
      <div class="row-gap" style="justify-content:space-between">
        <button id="btn-copy-snippet" class="btn">${isFa ? "کپی کد" : "Copy Code"}</button>
        <button id="btn-back-login" class="btn btn-primary">${isFa ? "بازگشت به ورود" : "Back to Login"}</button>
      </div>
      `
    );
    el("help-open-url").addEventListener("click", (e) => {
      e.preventDefault();
      invoke("open_external_url", { url: "https://ios.bargheman.com/" });
    });
    el("btn-copy-snippet").addEventListener("click", () => {
      navigator.clipboard.writeText(code);
      el("btn-copy-snippet").textContent = isFa ? "کپی شد!" : "Copied!";
    });
    el("btn-back-login").addEventListener("click", openLoginModal);
  };

  el("btn-help-bill").addEventListener("click", () => {
    const isFa = state.lang === "fa";
    showHelpModal(
      isFa ? "راهنمای پیدا کردن شناسه قبض (Bill ID)" : "How to find your Bill ID",
      isFa
        ? 'به آدرس زیر بروید و با شماره موبایل خود وارد شوید. سپس کد زیر را در کنسول مرورگر (Console) وارد کنید. اگر بار اول است، ابتدا عبارت "allow pasting" را تایپ کنید.'
        : 'Visit the URL below and log in with your phone number. Then paste the code below into your browser console (type "allow pasting" first if prompted).',
      "console.log(JSON.parse(JSON.parse(localStorage.getItem('billDefault') || '\"\"')).billIdentifier);"
    );
  });

  el("btn-help-token").addEventListener("click", () => {
    const isFa = state.lang === "fa";
    showHelpModal(
      isFa ? "راهنمای دریافت توکن (Bearer Token)" : "How to obtain your Token",
      isFa
        ? 'به آدرس زیر بروید و با شماره موبایل خود وارد شوید. سپس کد زیر را در کنسول مرورگر (Console) وارد کنید تا توکن شما نمایش داده شود. اگر بار اول است، ابتدا "allow pasting" را تایپ کنید.'
        : 'Visit the URL below and log in with your phone number. Then paste the code below into your browser console to print your Token (type "allow pasting" first if prompted).',
      "console.log(JSON.parse(JSON.parse(localStorage.getItem('userData') || '\"\"'))._token);"
    );
  });

  el("btn-manual-save").addEventListener("click", async () => {
    const billId = el("manual-bill").value.trim();
    const token = el("manual-token").value.trim();
    if (!billId || !token) return;
    try {
      state.bootstrap = await invoke("save_manual_credentials", {
        token,
        bills: [{ bill_id: billId, label: "", city: "", address: "", saapa_id: null }],
        mobile: el("login-mobile").value.trim(),
      });
      closeModal();
      checkTokenExpirationWarning();
      refreshToday();
      renderBillsDropdown();
      await doRefresh();
      setupAutoRefresh();
      if (state.bootstrap?.config?.auto_check_updates !== false) {
        setTimeout(silentUpdateCheck, 3000);
      }
    } catch (err) {
      el("login-msg").textContent = `${state.lang === "fa" ? "خطا:" : "Error:"} ${err}`;
    }
  });
}

async function openSettingsModal(activePage = "general") {
  const cfg = state.bootstrap?.config;
  const dict = t();
  const isFa = state.lang === "fa";
  const winStartup = Boolean(state.winStartup);
  const jwtExp = state.bootstrap?.jwt_info?.exp_epoch_secs;
  const jwtExpired = Boolean(state.bootstrap?.jwt_info?.expired);
  let jwtText = isFa ? "نامشخص / توکن دستی" : "Unknown / Manual token";
  if (jwtExp) {
    const expDate = new Date(jwtExp * 1000);
    const jDate = fmtNum(gregorianToJalaliStr(expDate));
    const jTime = formatTimeForLang(expDate, state.lang);
    const expTag = jwtExpired ? (isFa ? " (منقضی شده)" : " (Expired)") : "";
    jwtText = `${jDate} — ${jTime}${expTag}`;
  }

  const billsHtml = (cfg.bills || [])
    .map(
      (b, idx) =>
        `<div class="settings-row">
          <span><strong>${escapeHtml(b.label || b.bill_id)}</strong> <span class="settings-hint">(${escapeHtml(b.bill_id)})</span></span>
          <div class="row-gap">
            <button class="btn btn-up-bill" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} title="${isFa ? 'انتقال به بالا' : 'Move Up'}">↑</button>
            <button class="btn btn-dn-bill" data-idx="${idx}" ${idx === (cfg.bills.length - 1) ? "disabled" : ""} title="${isFa ? 'انتقال به پایین' : 'Move Down'}">↓</button>
            <button class="btn btn-edit-bill" data-id="${escapeHtml(b.bill_id)}" data-lbl="${escapeHtml(b.label || "")}">${isFa ? "ویرایش" : "Edit"}</button>
            <button class="btn btn-danger btn-rm-bill" data-id="${escapeHtml(b.bill_id)}">${dict.remove}</button>
          </div>
        </div>`
    )
    .join("");

  const billOptions = (cfg.bills || [])
    .map((b) => `<option value="${escapeHtml(b.bill_id)}">${escapeHtml(b.label || b.bill_id)}</option>`)
    .join("");

  const memeQuotes = [
    {
      faTitle: "برقِ ما!",
      enTitle: "OUR Power!",
      fa: "تنها کشوری هستیم که برای دیدنِ جدولِ قطعی برق، باید با اینترنتِ گوشی دنبالش بگردیم چون مودم با برق کار می‌کنه!",
      en: "Checking the blackout schedule on mobile data because the router needs the electricity they just cut off.",
    },
    {
      faTitle: "برقِ ما!",
      enTitle: "OUR Power!",
      fa: "روی دریای نفت و گاز نشسته‌ایم، ولی کل برنامه‌ریزی زندگی‌مون بر اساس جدولِ خاموشیِ دو ساعته تنظیم می‌شه.",
      en: "Sitting on an ocean of oil and gas, yet planning our entire day around a 2-hour blackout schedule.",
    },
    {
      faTitle: "برقِ ما!",
      enTitle: "OUR Power!",
      fa: "قرار بود برق مجانی بشه؛ منظورشون این بود که کلاً قطعش می‌کنن تا کنتور نچرخه!",
      en: "They promised free electricity — turns out they just meant turning it off so the meter stops spinning.",
    },
  ];
  const memePick = memeQuotes[Math.floor(Math.random() * memeQuotes.length)];

  const navItems = isFa
    ? [
        ["general", svgIcon("settings"), "عمومی"],
        ["bills", svgIcon("bills"), "قبض‌ها"],
        ["refresh", svgIcon("refresh"), "بروزرسانی"],
        ["notif", svgIcon("notif"), "اعلان‌ها"],
        ["history", svgIcon("history"), "تاریخچه"],
        ["calendar", svgIcon("calendar"), "تقویم"],
        ["logs", svgIcon("logs"), "گزارش‌ها"],
        ["account", svgIcon("account"), "حساب کاربری"],
        ["about", svgIcon("about"), "درباره و بروزرسانی"],
      ]
    : [
        ["general", svgIcon("settings"), "General"],
        ["bills", svgIcon("bills"), "Bills"],
        ["refresh", svgIcon("refresh"), "Refresh"],
        ["notif", svgIcon("notif"), "Notifications"],
        ["history", svgIcon("history"), "History"],
        ["calendar", svgIcon("calendar"), "Calendar"],
        ["logs", svgIcon("logs"), "Logs"],
        ["account", svgIcon("account"), "Account"],
        ["about", svgIcon("about"), "About & Updates"],
      ];

  const navHtml = navItems
    .map(
      ([id, icon, lbl]) =>
        `<button class="settings-nav-btn ${activePage === id ? "active" : ""}" data-page="${id}"><span>${icon}</span><span>${lbl}</span></button>`
    )
    .join("");

  openModal(
    dict.settingsTitle,
    `
    <div class="settings-layout">
      <div class="settings-nav">${navHtml}</div>
      <div class="settings-content">
        <!-- General -->
        <div class="settings-page ${activePage === "general" ? "active" : ""}" data-page="general">
          <div class="settings-page-title">${isFa ? "تنظیمات عمومی" : "General"}</div>
          <div class="settings-card">
            <div class="settings-row">
              <div>
                <strong>${dict.language}</strong>
                <div class="settings-hint">${isFa ? "انتخاب زبان و جهت نمایش برنامه" : "Choose interface language and layout direction"}</div>
              </div>
              <select id="set-lang" class="form-input" style="width:160px">
                <option value="en" ${state.lang === "en" ? "selected" : ""}>English</option>
                <option value="fa" ${state.lang === "fa" ? "selected" : ""}>فارسی (Persian)</option>
              </select>
            </div>
            <div class="settings-row">
              <div>
                <strong>${isFa ? "تم برنامه" : "Theme"}</strong>
                <div class="settings-hint">${isFa ? "حالت روشن، تیره یا هماهنگ با ویندوز" : "Follow Windows or force Dark / Light mode"}</div>
              </div>
              <select id="set-theme" class="form-input" style="width:160px">
                <option value="auto" ${(cfg.theme || "auto") === "auto" ? "selected" : ""}>${isFa ? "خودکار (ویندوز)" : "Auto (System)"}</option>
                <option value="dark" ${cfg.theme === "dark" ? "selected" : ""}>${isFa ? "تیره" : "Dark"}</option>
                <option value="light" ${cfg.theme === "light" ? "selected" : ""}>${isFa ? "روشن" : "Light"}</option>
              </select>
            </div>
            <div class="settings-row">
              <div>
                <strong>${isFa ? "سبک آیکون‌ها" : "Icon Style"}</strong>
                <div class="settings-hint">${isFa ? "نمایش آیکون‌های SVG به صورت رنگی یا تک‌رنگ" : "Use colored or monochrome custom SVG icons"}</div>
              </div>
              <select id="set-icon-style" class="form-input" style="width:160px">
                <option value="colored" ${(cfg.icon_style || "colored") === "colored" ? "selected" : ""}>${isFa ? "آیکون‌های رنگی" : "Colored SVGs"}</option>
                <option value="mono" ${cfg.icon_style === "mono" ? "selected" : ""}>${isFa ? "آیکون‌های تک‌رنگ" : "Monochrome SVGs"}</option>
              </select>
            </div>
            <label class="checkbox-row"><input id="set-fa-digits" type="checkbox" ${cfg.persian_digits ? "checked" : ""} /> ${isFa ? "نمایش اعداد با ارقام فارسی (۰-۹)" : "Use Persian digits (۰-۹) in Persian mode"}</label>
          </div>
          <div class="settings-card">
            <strong>${isFa ? "اجرای خودکار و سینی سیستم" : "Startup & System Tray"}</strong>
            <label class="checkbox-row"><input id="set-win-startup" type="checkbox" ${winStartup ? "checked" : ""} /> ${isFa ? "اجرای خودکار هنگام بالا آمدن ویندوز" : "Launch on Windows startup"}</label>
            <label class="checkbox-row"><input id="set-minimized" type="checkbox" ${cfg.start_minimized ? "checked" : ""} /> ${dict.startMin}</label>
            <label class="checkbox-row"><input id="set-balloon" type="checkbox" ${cfg.tray_balloon ? "checked" : ""} /> ${isFa ? "نمایش اعلان هنگام اجرای مینیمایز در سینی سیستم" : "Show startup notification when minimized to tray"}</label>
            <label class="checkbox-row"><input id="set-close-tray" type="checkbox" ${cfg.close_to_tray !== false ? "checked" : ""} /> ${isFa ? "بستن پنجره به جای خروج، برنامه را در سینی سیستم نگه دارد" : "Minimize to system tray when closing window"}</label>
          </div>
        </div>

        <!-- Bills -->
        <div class="settings-page ${activePage === "bills" ? "active" : ""}" data-page="bills">
          <div class="settings-row">
            <div class="settings-page-title">${isFa ? "مدیریت قبض‌ها" : "Manage Bills"}</div>
            <button id="btn-sync-bills" class="btn">${isFa ? "همگام‌سازی از ساپا" : "Sync from Saapa"}</button>
          </div>
          <div id="bills-list-card" class="settings-card"></div>
          <div class="settings-card">
            <strong>${isFa ? "افزودن قبض جدید" : "Add New Bill"}</strong>
            <div class="row-gap">
              <input id="new-bill-id" class="form-input" placeholder="Bill ID" style="flex:1" />
              <input id="new-bill-lbl" class="form-input" placeholder="${isFa ? "نام دلخواه (مثلاً خانه)" : "Label (e.g. Home)"}" style="flex:1" />
              <button id="btn-add-bill" class="btn btn-primary">${dict.add}</button>
            </div>
          </div>
        </div>

        <!-- Refresh -->
        <div class="settings-page ${activePage === "refresh" ? "active" : ""}" data-page="refresh">
          <div class="settings-page-title">${isFa ? "بروزرسانی خودکار" : "Refresh"}</div>
          <div class="settings-card">
            <div class="settings-row">
              <label>${dict.autoRefreshMin}</label>
              <input id="set-interval" type="number" min="1" class="form-input" style="width:90px" value="${cfg.auto_check_interval}" />
            </div>
            <label class="checkbox-row"><input id="set-startup" type="checkbox" ${cfg.refresh_on_startup ? "checked" : ""} /> ${dict.refreshStartup}</label>
            <label class="checkbox-row"><input id="set-reconnect" type="checkbox" ${cfg.refresh_on_reconnect ? "checked" : ""} /> ${isFa ? "بروزرسانی هنگام اتصال مجدد اینترنت" : "Refresh on network reconnect"}</label>
            <label class="checkbox-row"><input id="set-focus" type="checkbox" ${cfg.refresh_on_focus ? "checked" : ""} /> ${isFa ? "بروزرسانی هنگام باز کردن پنجره" : "Refresh on window focus"}</label>
            <div class="settings-hint">${isFa ? "آخرین بروزرسانی:" : "Last refresh:"} <strong>${escapeHtml(state.lastRefreshText || (isFa ? "هنوز انجام نشده" : "Not yet"))}</strong></div>
          </div>
        </div>

        <!-- Notifications -->
        <div class="settings-page ${activePage === "notif" ? "active" : ""}" data-page="notif">
          <div class="settings-page-title">${isFa ? "اعلان‌ها و هشدارها" : "Notifications"}</div>
          <div class="settings-card">
            <div class="settings-row">
              <label><strong>${isFa ? "محدوده:" : "Scope:"}</strong></label>
              <select id="notif-bill-scope" class="form-input" style="width:200px">
                <option value="__global__">${isFa ? "سراسری (همه قبض‌ها)" : "Global (All Bills)"}</option>
                ${billOptions}
              </select>
            </div>
            <div class="settings-row">
              <div>
                <label><strong>${dict.remindersMin}</strong></label>
                <div class="settings-hint">${isFa ? "مثال: 30, 15, 5 (خالی = بدون اعلان برای این قبض)" : "e.g. 30, 15, 5 (empty = none for bill)"}</div>
              </div>
              <input id="set-reminders" class="form-input" style="width:160px" value="${(cfg.notification_reminders || [30]).join(", ")}" />
            </div>
            <label class="checkbox-row"><input id="set-muted" type="checkbox" ${cfg.notifications_muted ? "checked" : ""} /> ${dict.muteNotif}</label>
            <div><button id="btn-test-notif" class="btn">${isFa ? "ارسال اعلان آزمایشی" : "Send Test Notification"}</button></div>
          </div>
        </div>

        <!-- History -->
        <div class="settings-page ${activePage === "history" ? "active" : ""}" data-page="history">
          <div class="settings-page-title">${isFa ? "تاریخچه و پیش‌بینی" : "History & Prediction"}</div>
          <div class="settings-card">
            <div class="settings-row">
              <label>${isFa ? "تعداد رکورد برای پیش‌بینی (0 = همه):" : "Prediction history limit (0 = all):"}</label>
              <input id="set-pred-limit" type="number" min="0" class="form-input" style="width:90px" value="${cfg.prediction_history_limit ?? 100}" />
            </div>
            <div class="row-gap">
              <button id="btn-export-hist" class="btn">${dict.exportHistory}</button>
              <button id="btn-export-csv" class="btn">${isFa ? "خروجی CSV" : "Export CSV"}</button>
              <label class="btn" style="cursor:pointer">${isFa ? "ورود تاریخچه (JSON)" : "Import JSON"}<input id="inp-import-hist" type="file" accept=".json" hidden /></label>
              <button id="btn-clear-hist" class="btn btn-danger">${isFa ? "پاک کردن کل تاریخچه" : "Clear All History"}</button>
            </div>
          </div>
          <div class="settings-card">
            <strong>${isFa ? "تاریخچه بر اساس قبض" : "Per-Bill History"}</strong>
            <div class="row-gap">
              <select id="hist-bill-sel" class="form-input" style="flex:1">${billOptions}</select>
              <button id="btn-exp-bill-hist" class="btn">${isFa ? "خروجی قبض" : "Export Bill"}</button>
              <button id="btn-clr-bill-hist" class="btn btn-danger">${isFa ? "حذف تاریخچه قبض" : "Clear Bill"}</button>
            </div>
          </div>
        </div>

        <!-- Calendar -->
        <div class="settings-page ${activePage === "calendar" ? "active" : ""}" data-page="calendar">
          <div class="settings-page-title">${isFa ? "خروجی تقویم" : "Calendar Export"} (.ics)</div>
          <div class="settings-card">
            <div class="row-gap">
              <select id="cal-scope" class="form-input" style="flex:1">
                <option value="planned">${isFa ? "قطعی‌های برنامه‌ریزی شده" : "Planned Blackouts"}</option>
                <option value="history">${isFa ? "کل تاریخچه" : "All History"}</option>
              </select>
              <select id="cal-bill" class="form-input" style="flex:1">
                <option value="__all__">${dict.allBills}</option>
                ${billOptions}
              </select>
            </div>
            <div class="row-gap">
              <label>${isFa ? "یادآور (دقیقه قبل):" : "Reminder (min before):"}</label>
              <input id="cal-rem" type="number" min="0" class="form-input" style="width:80px" value="15" />
              <button id="btn-export-ics" class="btn btn-primary">${isFa ? "خروجی فایل .ics" : "Export .ics File"}</button>
            </div>
            <div class="row-gap">
              <button class="btn" onclick="window.__TAURI__.core.invoke('open_external_url',{url:'https://calendar.google.com/calendar/u/0/r/settings/export'})">Google Calendar</button>
              <button class="btn" onclick="window.__TAURI__.core.invoke('open_external_url',{url:'https://outlook.live.com/calendar/0/addcalendar'})">Outlook</button>
              <button class="btn" onclick="window.__TAURI__.core.invoke('open_external_url',{url:'https://www.icloud.com/calendar/'})">Apple Calendar</button>
            </div>
          </div>
        </div>

        <!-- Logs -->
        <div class="settings-page ${activePage === "logs" ? "active" : ""}" data-page="logs">
          <div class="settings-page-title">${isFa ? "گزارش‌های برنامه" : "Application Logs"}</div>
          <div class="settings-card">
            <div class="settings-row">
              <label class="checkbox-row"><input id="set-logging" type="checkbox" ${cfg.logging_enabled ? "checked" : ""} /> ${isFa ? "فعال‌سازی ذخیره گزارش در فایل" : "Enable file logging"}</label>
              <div class="row-gap">
                <button id="btn-refresh-logs" class="btn">${isFa ? "بروزرسانی" : "Refresh"}</button>
                <button id="btn-clear-logs" class="btn btn-danger">${isFa ? "پاک کردن" : "Clear"}</button>
              </div>
            </div>
            <textarea id="logs-viewer" class="form-input" readonly style="height:170px;font-family:Consolas,monospace;font-size:11.5px;resize:none"></textarea>
          </div>
        </div>

        <!-- Account -->
        <div class="settings-page ${activePage === "account" ? "active" : ""}" data-page="account">
          <div class="settings-page-title">${isFa ? "حساب کاربری" : "Account"}</div>
          <div class="settings-card">
            <div class="settings-hint">${isFa ? "انقضای توکن:" : "Token expiration:"} <strong>${escapeHtml(jwtText)}</strong></div>
            <div><button id="btn-relogin" class="btn btn-primary">${dict.relogin}</button></div>
          </div>
        </div>

        <!-- About & Updates -->
        <div class="settings-page ${activePage === "about" ? "active" : ""}" data-page="about">
          <div class="settings-page-title">${isFa ? "درباره و بروزرسانی" : "About & Updates"}</div>
          <div class="settings-card">
            <div><strong>BargheMaa v${escapeHtml(state.bootstrap.version)}</strong></div>
            <div class="settings-hint">${isFa ? "منبع داده: سرویس ساپا (Saapa API)" : "Data source: Saapa API"}</div>
            <label class="checkbox-row"><input id="set-auto-update" type="checkbox" ${cfg.auto_check_updates !== false ? "checked" : ""} /> ${isFa ? "بررسی خودکار بروزرسانی هنگام اجرا" : "Check for updates automatically on startup"}</label>
            <div class="row-gap">
              <button id="btn-check-update" class="btn btn-primary">${dict.checkUpdates}</button>
            </div>
            <div id="update-status" class="settings-hint"></div>
          </div>
          <div class="settings-card" style="flex-direction:row;align-items:center;gap:14px">
            <img src="barghemaa-meme.png" alt="BargheMaa" style="width:78px;height:auto;flex-shrink:0;border-radius:8px" />
            <div style="display:flex;flex-direction:column;gap:4px">
              <strong>${isFa ? memePick.faTitle : memePick.enTitle}</strong>
              <span class="settings-hint">${isFa ? memePick.fa : memePick.en}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="row-gap" style="justify-content:flex-end;border-top:1px solid var(--border);padding-top:12px">
      <button id="btn-cancel-settings" class="btn">${isFa ? "بستن" : "Close"}</button>
      <button id="btn-save-settings" class="btn btn-primary">${dict.saveSettings}</button>
    </div>
  `
  );

  const origTheme = cfg.theme || "auto";
  const origIconStyle = cfg.icon_style || "colored";
  const origFaDigits = Boolean(cfg.persian_digits);
  state.onModalCancel = () => {
    applyTheme(origTheme);
    applyIconStyle(origIconStyle);
    if (state.bootstrap?.config) {
      state.bootstrap.config.persian_digits = origFaDigits;
      applyLanguage(state.lang);
    }
  };

  let logsLoaded = false;
  const loadLogs = async () => {
    const viewer = el("logs-viewer");
    if (!viewer) return;
    viewer.value = dict.loading;
    const text = await invoke("get_logs").catch(() => "");
    viewer.value = text || (isFa ? "گزارشی ثبت نشده است." : "No logs yet.");
    logsLoaded = true;
  };
  if (activePage === "logs") {
    loadLogs();
  }

  document.querySelectorAll(".settings-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".settings-nav-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".settings-page").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.querySelector(`.settings-page[data-page="${btn.dataset.page}"]`).classList.add("active");
      if (btn.dataset.page === "logs" && !logsLoaded) {
        loadLogs();
      }
    });
  });

  const renderBillsSettingsList = (loadingText = null) => {
    const card = el("bills-list-card");
    if (!card) return;
    if (loadingText) {
      card.innerHTML = `<span class="settings-hint">${escapeHtml(loadingText)}</span>`;
      return;
    }
    const list = state.bootstrap.config.bills || [];
    if (list.length === 0) {
      card.innerHTML = `<span class="settings-hint">${dict.noBills}</span>`;
      return;
    }
    card.innerHTML = list
      .map(
        (b, idx) =>
          `<div class="settings-row">
            <span><strong>${escapeHtml(b.label || b.bill_id)}</strong> <span class="settings-hint">(${escapeHtml(b.bill_id)})</span></span>
            <div class="row-gap">
              <button class="btn btn-up-bill" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} title="${isFa ? 'انتقال به بالا' : 'Move Up'}">↑</button>
              <button class="btn btn-dn-bill" data-idx="${idx}" ${idx === list.length - 1 ? "disabled" : ""} title="${isFa ? 'انتقال به پایین' : 'Move Down'}">↓</button>
              <button class="btn btn-edit-bill" data-id="${escapeHtml(b.bill_id)}" data-lbl="${escapeHtml(b.label || "")}">${isFa ? "ویرایش" : "Edit"}</button>
              <button class="btn btn-danger btn-rm-bill" data-id="${escapeHtml(b.bill_id)}">${dict.remove}</button>
            </div>
          </div>`
      )
      .join("");

    card.querySelectorAll(".btn-rm-bill").forEach((btn) => {
      btn.addEventListener("click", async () => {
        renderBillsSettingsList(dict.loading);
        try {
          state.bootstrap.config.bills = await invoke("remove_bill", { billId: btn.dataset.id });
          refreshToday();
          renderBillsDropdown();
        } catch (err) {
          showErrorModal(isFa ? "خطا در حذف قبض" : "Remove Bill Failed", String(err));
        } finally {
          renderBillsSettingsList();
        }
      });
    });

    card.querySelectorAll(".btn-edit-bill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bid = btn.dataset.id;
        state.onModalCancel = null;
        showPromptModal(
          isFa ? "ویرایش نام قبض" : "Edit Bill Label",
          isFa ? "نام جدید قبض:" : "New bill label:",
          btn.dataset.lbl || "",
          async (newLbl) => {
            try {
              state.bootstrap.config.bills = await invoke("update_bill_label", { billId: bid, label: newLbl });
              refreshToday();
              renderBillsDropdown();
              openSettingsModal("bills");
            } catch (err) {
              showErrorModal(isFa ? "خطا در ویرایش قبض" : "Edit Bill Failed", String(err));
            }
          },
          () => openSettingsModal("bills")
        );
      });
    });

    const moveBill = async (idx, delta) => {
      const arr = [...(state.bootstrap.config.bills || [])];
      const target = idx + delta;
      if (target < 0 || target >= arr.length) return;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      renderBillsSettingsList(dict.loading);
      try {
        state.bootstrap.config.bills = await invoke("reorder_bills", { billIds: arr.map((b) => b.bill_id) });
        refreshToday();
        renderBillsDropdown();
      } catch (err) {
        showErrorModal(isFa ? "خطا در مرتب‌سازی قبض‌ها" : "Reorder Failed", String(err));
      } finally {
        renderBillsSettingsList();
      }
    };
    card.querySelectorAll(".btn-up-bill").forEach((b) => b.addEventListener("click", () => moveBill(Number(b.dataset.idx), -1)));
    card.querySelectorAll(".btn-dn-bill").forEach((b) => b.addEventListener("click", () => moveBill(Number(b.dataset.idx), 1)));
  };

  renderBillsSettingsList();

  // Load Windows startup registry state asynchronously so the modal opens instantly.
  invoke("get_windows_startup")
    .then((enabled) => {
      state.winStartup = Boolean(enabled);
      const cb = el("set-win-startup");
      if (cb) cb.checked = state.winStartup;
    })
    .catch(() => {});

  // Live language preview & save when user switches language in General.
  el("set-fa-digits").addEventListener("change", (e) => {
    state.bootstrap.config.persian_digits = e.target.checked;
    applyLanguage(state.lang);
  });
  el("set-theme").addEventListener("change", (e) => {
    applyTheme(e.target.value);
  });
  el("set-icon-style").addEventListener("change", (e) => {
    applyIconStyle(e.target.value);
  });

  el("set-lang").addEventListener("change", async (e) => {
    state.onModalCancel = null;
    const newLang = e.target.value;
    applyLanguage(newLang);
    state.bootstrap.config.language = newLang;
    await invoke("save_settings", {
      settings: {
        ...state.bootstrap.config,
        github_repo: cfg.github_repo || "M-Zoghi/barghe-maa",
        language: newLang,
        theme: el("set-theme")?.value || cfg.theme || "auto",
        icon_style: el("set-icon-style")?.value || cfg.icon_style || "colored",
        auto_check_updates: el("set-auto-update") ? el("set-auto-update").checked : (cfg.auto_check_updates !== false),
        persian_digits: el("set-fa-digits") ? el("set-fa-digits").checked : Boolean(cfg.persian_digits),
        close_to_tray: el("set-close-tray") ? el("set-close-tray").checked : (cfg.close_to_tray !== false),
      },
    }).catch(() => {});
    openSettingsModal("general");
  });

  el("btn-cancel-settings").addEventListener("click", closeModal);

  el("btn-sync-bills").addEventListener("click", async () => {
    renderBillsSettingsList(isFa ? "در حال دریافت قبض‌ها از ساپا..." : "Loading bills from Saapa...");
    try {
      state.bootstrap.config.bills = await invoke("sync_bills_from_saapa");
      refreshToday();
  renderBillsDropdown();
      renderBillsSettingsList();
    } catch (err) {
      renderBillsSettingsList();
      showErrorModal(isFa ? "خطا در همگام‌سازی" : "Sync Failed", String(err));
    }
  });

  el("btn-add-bill").addEventListener("click", async () => {
    const billId = el("new-bill-id").value.trim();
    const label = el("new-bill-lbl").value.trim();
    if (!billId) return;
    renderBillsSettingsList(dict.loading);
    try {
      state.bootstrap.config.bills = await invoke("add_bill", { billId, label });
      el("new-bill-id").value = "";
      el("new-bill-lbl").value = "";
      refreshToday();
  renderBillsDropdown();
      renderBillsSettingsList();
    } catch (err) {
      renderBillsSettingsList();
      showErrorModal(isFa ? "خطا در افزودن قبض" : "Add Bill Failed", String(err));
    }
  });

  const perBillDraft = { ...(cfg.per_bill_reminders || {}) };
  let activeNotifScope = "__global__";
  el("notif-bill-scope").addEventListener("change", (e) => {
    const raw = el("set-reminders").value.split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => !Number.isNaN(n) && n >= 0);
    if (activeNotifScope === "__global__") {
      cfg.notification_reminders = raw.length ? raw : [30];
    } else {
      perBillDraft[activeNotifScope] = raw;
    }
    activeNotifScope = e.target.value;
    if (activeNotifScope === "__global__") {
      el("set-reminders").value = (cfg.notification_reminders || [30]).join(", ");
    } else {
      el("set-reminders").value = (perBillDraft[activeNotifScope] || cfg.notification_reminders || [30]).join(", ");
    }
  });

  el("btn-exp-bill-hist")?.addEventListener("click", async () => {
    const bid = el("hist-bill-sel").value;
    if (!bid) return;
    const json = await invoke("export_history_json", { billId: bid });
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BargheMaaHistory_${bid}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  el("btn-clr-bill-hist")?.addEventListener("click", () => {
    const bid = el("hist-bill-sel").value;
    if (!bid) return;
    state.onModalCancel = null;
    showConfirmModal(
      isFa ? "حذف تاریخچه قبض" : "Clear Bill History",
      isFa ? "آیا از پاک کردن تاریخچه این قبض مطمئن هستید؟" : "Clear history for this bill?",
      async () => {
        try {
          await invoke("clear_bill_history", { billId: bid });
          state.viewsByBill = await invoke("get_cached_views");
          renderActiveViews();
          openSettingsModal("history");
        } catch (err) {
          showErrorModal(isFa ? "خطا" : "Error", String(err));
        }
      },
      () => openSettingsModal("history")
    );
  });

  el("btn-refresh-logs").addEventListener("click", loadLogs);
  el("btn-clear-logs").addEventListener("click", async () => {
    await invoke("clear_logs").catch(() => {});
    loadLogs();
  });

  el("btn-test-notif").addEventListener("click", () => invoke("test_notification"));

  el("btn-export-hist").addEventListener("click", async () => {
    const json = await invoke("export_history_json", { billId: null });
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "BargheMaaHistory.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  el("btn-export-csv").addEventListener("click", () => {
    const view = state.viewsByBill["__all__"] || state.viewsByBill[state.currentBillId] || { history: [] };
    const rows = view.history || [];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const header = ["Outage Date", "Weekday", "Bill ID", "Start Time", "Stop Time", "Reason", "Register Date", "Registrar", "Outage No.", "Address"];
    const lines = [header.map(esc).join(",")];
    for (const r of rows) {
      lines.push([r.outage_date, r.weekday, r.bill_id, r.outage_time, r.outage_stop_time, r.reason_outage, r.reg_date, r.registrar, r.outage_number, r.address].map(esc).join(","));
    }
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "BargheMaaHistory.csv";
    a.click();
    URL.revokeObjectURL(url);
  });

  el("inp-import-hist").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const added = await invoke("import_history_json", { rawJson: await file.text(), billId: null });
      state.viewsByBill = await invoke("get_cached_views");
      renderActiveViews();
      alert(isFa ? `${added} مورد جدید وارد شد.` : `Imported ${added} new entries.`);
    } catch (err) {
      showErrorModal(isFa ? "خطا در ورود فایل" : "Import Failed", String(err));
    }
  });

  el("btn-clear-hist").addEventListener("click", () => {
    state.onModalCancel = null;
    showConfirmModal(
      isFa ? "پاک کردن کل تاریخچه" : "Clear All History",
      isFa ? "آیا از پاک کردن کل تاریخچه مطمئن هستید؟ این عملیات قابل بازگشت نیست." : "Are you sure you want to clear all history? This cannot be undone.",
      async () => {
        try {
          await invoke("clear_history");
          state.viewsByBill = await invoke("get_cached_views");
          renderActiveViews();
          openSettingsModal("history");
        } catch (err) {
          showErrorModal(isFa ? "خطا" : "Error", String(err));
        }
      },
      () => openSettingsModal("history")
    );
  });

  el("btn-export-ics").addEventListener("click", async () => {
    try {
      const ics = await invoke("export_ics", {
        scope: el("cal-scope").value,
        billId: el("cal-bill").value,
        reminderMins: parseInt(el("cal-rem").value, 10) || 15,
      });
      const blob = new Blob([ics], { type: "text/calendar" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "barghemaa_blackouts.ics";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showErrorModal(isFa ? "خطا در خروجی تقویم" : "Calendar Export Failed", String(err));
    }
  });

  el("btn-relogin").addEventListener("click", () => {
    closeModal();
    openLoginModal();
  });

  el("btn-save-settings").addEventListener("click", async () => {
    const rawRem = el("set-reminders")
      .value.split(",")
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n >= 0);

    if (activeNotifScope === "__global__") {
      cfg.notification_reminders = rawRem.length ? rawRem : [30];
    } else {
      perBillDraft[activeNotifScope] = rawRem;
    }

    const newLang = el("set-lang").value;

    try {
      state.bootstrap.config = await invoke("save_settings", {
        settings: {
          auto_check_interval: Math.max(1, parseInt(el("set-interval").value, 10) || 60),
          refresh_on_startup: el("set-startup").checked,
          refresh_on_focus: el("set-focus").checked,
          refresh_on_reconnect: el("set-reconnect").checked,
          notification_reminders: cfg.notification_reminders || [30],
          notifications_muted: el("set-muted").checked,
          start_minimized: el("set-minimized").checked,
          tray_balloon: el("set-balloon").checked,
          prediction_history_limit: Math.max(0, parseInt(el("set-pred-limit").value, 10) || 0),
          logging_enabled: el("set-logging").checked,
          per_bill_reminders: perBillDraft,
          github_repo: cfg.github_repo || "M-Zoghi/barghe-maa",
          language: newLang,
          theme: el("set-theme")?.value || cfg.theme || "auto",
          icon_style: el("set-icon-style")?.value || cfg.icon_style || "colored",
          auto_check_updates: el("set-auto-update") ? el("set-auto-update").checked : (cfg.auto_check_updates !== false),
          persian_digits: el("set-fa-digits") ? el("set-fa-digits").checked : Boolean(cfg.persian_digits),
          close_to_tray: el("set-close-tray") ? el("set-close-tray").checked : (cfg.close_to_tray !== false),
        },
      });
    } catch (err) {
      showErrorModal(isFa ? "خطا در ذخیره تنظیمات" : "Save Settings Failed", String(err));
      return;
    }
    const startupEnabled = el("set-win-startup").checked;
    state.winStartup = startupEnabled;
    await invoke("set_windows_startup", { enabled: startupEnabled }).catch((err) => {
      showErrorModal(isFa ? "خطا در اجرای خودکار" : "Startup Error", String(err));
    });
    applyLanguage(newLang);
    setupAutoRefresh();
    if (state.bootstrap?.config?.auto_check_updates !== false) {
      setTimeout(silentUpdateCheck, 3000);
    }
    state.onModalCancel = null;
    closeModal();
  });

  el("btn-check-update").addEventListener("click", async () => {
    const out = el("update-status");
    out.textContent = dict.checking;
    try {
      const info = await invoke("check_updates");
      if (!info.available) {
        out.textContent = `${dict.upToDate} (${info.latest_version || info.current_version}).`;
      } else {
        out.innerHTML = `${dict.newVersion} <strong>${escapeHtml(info.latest_version)}</strong> `;
        if (info.download_url && info.asset_name) {
          const btn = document.createElement("button");
          btn.className = "btn btn-primary";
          btn.textContent = dict.downloadUpdate;
          btn.onclick = async () => {
            btn.disabled = true;
            out.innerHTML = `<div class="update-progress-wrap"><div class="settings-hint" id="upd-prog-lbl">0%</div><div class="update-progress-bar"><div class="update-progress-fill" id="upd-prog-fill"></div></div></div>`;
            let unlisten = null;
            if (window.__TAURI__?.event?.listen) {
              unlisten = await window.__TAURI__.event.listen("update-progress", (ev) => {
                const { downloaded, total, percent } = ev.payload || {};
                const fill = el("upd-prog-fill");
                const lbl = el("upd-prog-lbl");
                if (fill) fill.style.width = `${percent}%`;
                if (lbl) {
                  const mbD = (downloaded / 1048576).toFixed(1);
                  const mbT = total ? ` / ${(total / 1048576).toFixed(1)} MB` : " MB";
                  lbl.textContent = `${percent}% (${mbD}${mbT})`;
                }
              });
            }
            try {
              await invoke("apply_update", { downloadUrl: info.download_url, assetName: info.asset_name });
            } catch (e) {
              if (unlisten) unlisten();
              out.textContent = String(e);
            }
          };
          out.appendChild(btn);
        } else if (info.html_url) {
          const link = document.createElement("button");
          link.className = "btn";
          link.textContent = dict.openRelease;
          link.onclick = () => invoke("open_external_url", { url: info.html_url });
          out.appendChild(link);
        }
      }
    } catch (err) {
      out.textContent = `${err}`;
    }
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

window.addEventListener("DOMContentLoaded", init);
