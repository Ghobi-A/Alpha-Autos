import { useSyncExternalStore } from "react";
import { getPref, isReduced, setPref } from "../lib/motion";

const sub = (fn: () => void) => { window.addEventListener("storage", fn); return () => window.removeEventListener("storage", fn); };

/** Lets visitors turn motion on or off regardless of their system setting. */
export default function MotionToggle() {
  useSyncExternalStore(sub, getPref, () => "system");
  const reduced = typeof window !== "undefined" && isReduced();
  return (
    <button type="button" className="motion-toggle" aria-pressed={!reduced}
      onClick={() => { setPref(reduced ? "full" : "reduced"); location.reload(); }}>
      Motion: {reduced ? "off" : "on"}
    </button>
  );
}
