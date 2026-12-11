/*
 * One source of truth for "should this page move?".
 * The system reduced-motion setting is the default; a visitor can override it
 * from the footer toggle, remembered in localStorage. The inline head script
 * applies the same rule before first paint, so CSS can key off html[data-reduced].
 */
import { useEffect, useState, useSyncExternalStore } from "react";

export type MotionPref = "system" | "full" | "reduced";
const KEY = "alphas-motion";
const QUERY = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();
const browser = typeof window !== "undefined";
let memory: MotionPref | null = null;

export function getPref(): MotionPref {
  if (!browser) return "system";
  if (memory) return memory;
  try {
    const stored = localStorage.getItem(KEY);
    return stored === "full" || stored === "reduced" ? stored : "system";
  } catch { return "system"; }
}

export const isReduced = () => {
  if (!browser) return false;
  const pref = getPref();
  return pref === "reduced" || (pref === "system" && matchMedia(QUERY).matches);
};

function apply() {
  document.documentElement.toggleAttribute("data-reduced", isReduced());
  listeners.forEach((listen) => listen());
}

export function setPref(pref: MotionPref): void {
  try {
    if (pref === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, pref);
  } catch { /* storage blocked: lasts for this page only */ }
  memory = pref;
  apply();
}

let watching = false;
function subscribe(listener: () => void) {
  if (!watching && browser) {
    watching = true;
    matchMedia(QUERY).addEventListener("change", apply);
  }
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Reduced motion as React state (false on the server and during hydration). */
export const useReduced = () => useSyncExternalStore(subscribe, isReduced, () => false);

/** False during prerender and hydration, true once React owns the page. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

const media = (query: string) => (notify: () => void) => {
  const m = window.matchMedia(query);
  m.addEventListener("change", notify);
  return () => m.removeEventListener("change", notify);
};
const fineSub = media("(hover: hover) and (pointer: fine)");
export const useFinePointer = () =>
  useSyncExternalStore(fineSub, () => matchMedia("(hover: hover) and (pointer: fine)").matches, () => false);

export const ease = [0.23, 1, 0.32, 1] as const;
