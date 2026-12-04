"use client";

/**
 * session — 예시 로그인 상태(로그인 서버가 없어 이 브라우저의 localStorage에만 기억해요).
 *  - 로그인 · 회원가입: 이메일 형식과 비밀번호 8자 이상이면 바로 로그인돼요.
 *  - 로그인하면: 헤더 '로그인' → '마이페이지', 파일 10MB · 600 DPI, 편집 툴 '저장'이 실제로 마이페이지에 저장돼요.
 *  - 저장한 차트는 이 브라우저(mac-saved)에 남아요. 로그아웃해도 지우지 않아요(다시 로그인하면 그대로).
 */
import { useEffect, useState } from "react";
import { limits } from "@/content/common";
import type { MyChart, MyDataset } from "@/content/pages";

const KEY = "mac-session";
const SAVED = "mac-saved";
const EVENT = "mac-session-change";

export type Session = { email: string };

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try {
    if (v === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* 저장 공간을 못 쓰는 브라우저면 이번 화면에서만 유지 */
  }
  window.dispatchEvent(new Event(EVENT));
}

export const getSession = () => (typeof window === "undefined" ? null : read<Session | null>(KEY, null));
export const signIn = (email: string) => write(KEY, { email: email.trim() });
export const signOut = () => write(KEY, null);

/** 로그인 상태 — ready 전(첫 그리기)에는 null이라 서버 화면과 어긋나지 않아요 */
export function useSession() {
  const [s, setS] = useState<{ session: Session | null; ready: boolean }>({ session: null, ready: false });
  useEffect(() => {
    const sync = () => setS({ session: getSession(), ready: true });
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return s;
}

/** 회원이면 10MB, 아니면 5MB */
export const uploadLimitMb = (member: boolean) => (member ? limits.memberMb : limits.guestMb);

/** 이 브라우저에 저장한 데이터셋(편집 툴 '저장') */
export const getSaved = () => (typeof window === "undefined" ? [] : read<MyDataset[]>(SAVED, []));
export function saveChart(set: { name: string; head: string[]; rows: string[][] }, chart: Omit<MyChart, "id">) {
  const all = getSaved();
  const now = new Date();
  const saved = `${now.getMonth() + 1}월 ${now.getDate()}일`;
  const id = `saved-${set.name}`;
  const ch: MyChart = { ...chart, id: `c${now.getTime()}` };
  const i = all.findIndex((d) => d.id === id);
  // 같은 데이터셋에 같은 제목 · 같은 유형 차트가 있으면 새로 덧붙이지 않고 덮어써요(저장을 여러 번 눌러도 하나)
  if (i >= 0) {
    const rest = all[i].charts.filter((c) => !(c.title === ch.title && c.kind === ch.kind));
    all[i] = { ...all[i], head: set.head, rows: set.rows, saved, charts: [...rest, ch] };
  }
  else all.unshift({ id, name: set.name, saved, head: set.head, rows: set.rows, charts: [ch] });
  write(SAVED, all);
}
export function setSaved(all: MyDataset[]) {
  write(SAVED, all);
}

/**
 * 비회원이 편집 툴에서 '저장' → 로그인 · 회원가입으로 가면, 만들던 차트를 잠깐 맡겨 두었다가(sessionStorage)
 * 로그인하는 순간 마이페이지에 저장해요. 로그인하고 돌아와도 작업이 사라지지 않게.
 */
const PENDING = "mac-pending-save";
type Pending = { set: { name: string; head: string[]; rows: string[][] }; chart: Omit<MyChart, "id"> };
export function holdPending(p: Pending) {
  try {
    sessionStorage.setItem(PENDING, JSON.stringify(p));
  } catch {
    /* 맡겨 둘 수 없으면 로그인 뒤 다시 만들어야 해요 */
  }
}
/** 맡겨 둔 차트가 있으면 저장하고 true */
export function flushPending() {
  try {
    const v = sessionStorage.getItem(PENDING);
    if (!v) return false;
    sessionStorage.removeItem(PENDING);
    const p = JSON.parse(v) as Pending;
    saveChart(p.set, p.chart);
    return true;
  } catch {
    return false;
  }
}
