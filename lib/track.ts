"use client";

/**
 * track — the one door for product analytics events (GA4 + Microsoft Clarity).
 *
 * Both tools load only when their env var is set (components/analytics.tsx), so with neither set
 * every call here is a no-op in production; in development the event is printed to the console.
 * The event list and why each one exists: docs/ANALYTICS.md.
 *
 * Privacy rule: the site promises that uploaded files stay in the browser. Never pass file names,
 * column names, cell values, chart titles or anything else the user typed. Send only kinds, counts,
 * formats and the fixed names of options (see optionValue below).
 */

type Value = string | number | boolean;
export type TrackParams = Record<string, Value | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

// The same event with the same values inside this window is one action seen twice
// (double click, React Strict Mode running an effect twice in development, a re-render): send it once.
const SAME_EVENT_MS = 1000;
const recent = new Map<string, number>();

// Clarity tags (clarity "set"): filters for recordings, e.g. "chart_type = bar" or "exported = yes".
const FLAG_TAGS: Record<string, (p: TrackParams) => [string, string] | null> = {
  export_chart: () => ["exported", "yes"],
  export_fail: (p) => ["export_fail", String(p.error_type ?? "other")],
  upload_fail: (p) => ["upload_fail", String(p.reason ?? "other")],
  option_set: () => ["edited", "yes"],
  chart_empty: () => ["chart_empty", "yes"],
  sign_up: () => ["signed_up", "yes"],
};

export function track(name: string, params: TrackParams = {}) {
  if (typeof window === "undefined") return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined)) as Record<string, Value>;
  const key = name + JSON.stringify(clean);
  const now = performance.now();
  if (now - (recent.get(key) ?? -Infinity) < SAME_EVENT_MS) return;
  recent.set(key, now);
  if (recent.size > 50) for (const [k, at] of recent) if (now - at >= SAME_EVENT_MS) recent.delete(k);
  if (process.env.NODE_ENV !== "production") console.debug("[track]", name, clean);
  try {
    window.gtag?.("event", name, clean);
    // Clarity: lets recordings be filtered by what happened in them (e.g. upload_fail, export_chart)
    window.clarity?.("event", name);
    if (typeof clean.chart_type === "string") window.clarity?.("set", "chart_type", clean.chart_type);
    if (typeof clean.member === "boolean") window.clarity?.("set", "member", clean.member ? "member" : "guest");
    const flag = FLAG_TAGS[name]?.(clean);
    if (flag) window.clarity?.("set", flag[0], flag[1]);
  } catch {
    /* analytics must never break the page */
  }
}

/** Row counts as ranges, so reports group nicely and exact table sizes are not sent */
export function rowBucket(n: number) {
  if (n <= 10) return "1-10";
  if (n <= 50) return "11-50";
  if (n <= 200) return "51-200";
  if (n <= 1000) return "201-1000";
  if (n <= 5000) return "1001-5000";
  return "5000+";
}

/** Seconds as ranges, so GA4 screens show the spread (its standard reports only sum and average) */
export function timeBucket(s: number | undefined) {
  if (s === undefined) return undefined;
  if (s <= 30) return "0-30s";
  if (s <= 60) return "31-60s";
  if (s <= 180) return "1-3m";
  if (s <= 600) return "3-10m";
  return "10m+";
}

/** Error codes from our API (ApiError.code, like INVALID_PASSWORD) or fixed reasons; never a message */
export function errCode(e: unknown) {
  const code = typeof e === "string" ? e : e && typeof e === "object" && "code" in e ? String((e as { code: unknown }).code) : "";
  return /^[A-Za-z0-9_-]{1,40}$/.test(code) ? code : e instanceof Error ? "error" : "unknown";
}

// Time from a successful upload to later steps (first chart, download). Kept in memory only:
// after a refresh it is unknown and the seconds param is simply left out.
let uploadedAt = 0;
export function markUpload() {
  uploadedAt = performance.now();
}
export function secondsSinceUpload() {
  return uploadedAt ? Math.round((performance.now() - uploadedAt) / 1000) : undefined;
}

// Where the person was before this page (client-side navigation keeps document.referrer unchanged,
// so components/analytics notes each path). Only fixed place names leave this file.
const PLACES: [RegExp, string][] = [
  [/^\/$/, "home"],
  [/^\/start/, "start"],
  [/^\/studio/, "editor"],
  [/^\/mypage/, "mypage"],
  [/^\/login/, "login"],
  [/^\/signup/, "signup"],
  [/^\/charts/, "charts"],
  [/^\/(guide|usage)/, "guide"],
];
const paths = { now: "", before: "" };
export function notePath(path: string) {
  if (path === paths.now) return;
  paths.before = paths.now;
  paths.now = path;
}
export function cameFrom() {
  // A page's own effects run before the note for its path, so "now" may still be the previous page
  const prev = paths.now && paths.now !== window.location.pathname ? paths.now : paths.before;
  if (!prev) return "direct";
  return PLACES.find(([re]) => re.test(prev))?.[1] ?? "other";
}

// A guest who pressed '저장' and went to log in or sign up (so signup_start can say why they came)
let savingAt = 0;
export function markSaveRedirect() {
  savingAt = performance.now();
}
export function cameToSave() {
  return savingAt > 0 && performance.now() - savingAt < 30 * 60 * 1000;
}

// One editor session at a time: when it opened, which settings groups and options were touched,
// whether a file came out. Module state instead of React refs so the editor's handlers stay pure.
let editor = { openedAt: 0, exported: false, left: true };
const touchedGroups = new Set<string>();
const touchedOptions = new Set<string>();
const optionTimers = new Map<string, number>();
// The editor can unmount and mount again at once without the person doing anything (the draft restore on
// '/start' after going back, React Strict Mode in development). A leave that quick waits a moment; if the
// editor opens again meanwhile it is the same visit, so neither the leave nor the second open is sent.
const QUICK_MS = 1500;
let quickLeave = 0;
/** The editor opened: starts a new editor session and sends editor_open (unless it is the same visit) */
export function openEditor(params: TrackParams) {
  const same = quickLeave > 0;
  window.clearTimeout(quickLeave);
  quickLeave = 0;
  editor = { openedAt: performance.now(), exported: false, left: false };
  touchedGroups.clear();
  touchedOptions.clear();
  if (!same) track("editor_open", params);
}
export function touchGroup(section: string, chartType: string) {
  if (touchedGroups.has(section)) return;
  touchedGroups.add(section);
  track("option_change", { section, chart_type: chartType });
}
export function markExported() {
  editor.exported = true;
}
function secondsInEditor() {
  return editor.openedAt ? Math.round((performance.now() - editor.openedAt) / 1000) : undefined;
}
export function editorStats() {
  return {
    edited: touchedGroups.size > 0 || touchedOptions.size > 0,
    sections_edited: touchedGroups.size,
    options_changed: touchedOptions.size,
    seconds_in_editor: secondsInEditor(),
  };
}
/** Leaving the editor (another screen, back to the chart list, closing or reloading the tab): sent once */
export function leaveEditor(chartType: string, unloading = false) {
  if (editor.left) return;
  editor.left = true;
  const quick = !unloading && !editor.exported && touchedGroups.size + touchedOptions.size === 0 && performance.now() - editor.openedAt < QUICK_MS;
  if (quick) {
    const at = editor.openedAt;
    quickLeave = window.setTimeout(() => {
      quickLeave = 0;
      track("editor_leave", { chart_type: chartType, edited: false, exported: false, options_changed: 0, seconds_in_editor: Math.round((performance.now() - at) / 1000) });
    }, QUICK_MS);
    return;
  }
  track("editor_leave", {
    chart_type: chartType,
    edited: touchedGroups.size > 0 || touchedOptions.size > 0,
    exported: editor.exported,
    options_changed: touchedOptions.size,
    seconds_in_editor: secondsInEditor(),
  });
}

// Options whose value the person types or picks freely: only "custom" / "empty" leaves the browser.
const FREE_OPTIONS = new Set(["title", "subtitle", "source", "custom", "binWidth", "margin", "count", "table", "labelCol", "errorCol", "rows"]);
export function optionValue(option: string, v: unknown): string {
  if (FREE_OPTIONS.has(option)) return v === "" || v === 0 ? "empty" : "custom";
  if (typeof v === "boolean") return v ? "on" : "off";
  if (typeof v === "number" || typeof v === "string") return String(v).slice(0, 40);
  return "changed";
}
/**
 * A settings change by the person (not by code). Sliders and typing fire on every step, so each
 * option waits until it has been still for a moment and then sends its final value once.
 */
export function noteOption(option: string, value: unknown, chartType: string) {
  touchedOptions.add(option);
  window.clearTimeout(optionTimers.get(option));
  optionTimers.set(
    option,
    window.setTimeout(() => {
      optionTimers.delete(option);
      track("option_set", { option, option_value: optionValue(option, value), chart_type: chartType });
    }, 1200),
  );
}
