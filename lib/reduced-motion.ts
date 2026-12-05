"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's "reduce motion" setting as a live value (false on the server and during hydration).
 * Reading it with useSyncExternalStore instead of copying it into state inside an effect keeps the
 * react-hooks lint rules happy without changing when anything renders.
 */
const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
