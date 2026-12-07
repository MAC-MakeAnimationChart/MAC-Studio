"use client";

/**
 * track — the one door for product analytics events (GA4 + Microsoft Clarity).
 *
 * Both tools load only when their env var is set (components/analytics.tsx), so with neither set
 * every call here is a no-op in production; in development the event is printed to the console.
 * The event list and why each one exists: docs/ANALYTICS.md.
 *
 * Privacy rule: the site promises that uploaded files stay in the browser. Never pass file names,
 * column names, cell values or chart titles. Send only kinds, counts and formats.
 */

type Value = string | number | boolean;
export type TrackParams = Record<string, Value | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function track(name: string, params: TrackParams = {}) {
  if (typeof window === "undefined") return;
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined));
  if (process.env.NODE_ENV !== "production") console.debug("[track]", name, clean);
  try {
    window.gtag?.("event", name, clean);
    // Clarity: lets recordings be filtered by what happened in them (e.g. upload_fail, export_chart)
    window.clarity?.("event", name);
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

// Time from a successful upload to later steps (first chart, download). Kept in memory only:
// after a refresh it is unknown and the seconds param is simply left out.
let uploadedAt = 0;
export function markUpload() {
  uploadedAt = performance.now();
}
export function secondsSinceUpload() {
  return uploadedAt ? Math.round((performance.now() - uploadedAt) / 1000) : undefined;
}

// One editor session at a time: when it opened and which settings groups were touched (each sent once).
// Module state instead of React refs so the editor's handlers stay pure in the React compiler's eyes.
let editorOpenedAt = 0;
const touchedGroups = new Set<string>();
export function markEditorOpen() {
  editorOpenedAt = performance.now();
  touchedGroups.clear();
}
export function touchGroup(section: string, chartType: string) {
  if (touchedGroups.has(section)) return;
  touchedGroups.add(section);
  track("option_change", { section, chart_type: chartType });
}
export function editorStats() {
  return {
    edited: touchedGroups.size > 0,
    sections_edited: touchedGroups.size,
    seconds_in_editor: editorOpenedAt ? Math.round((performance.now() - editorOpenedAt) / 1000) : undefined,
  };
}
