import { setPref } from "../lib/motion";
import { useHydrated, useReduced } from "../lib/motion";

/** Lets visitors turn motion on or off regardless of their system setting.
 *  Renders "on" in the prerendered HTML and during hydration (so the markup always
 *  matches), then shows the visitor's real setting. */
export default function MotionToggle() {
  const hydrated = useHydrated();
  const reduced = useReduced();
  const off = hydrated && reduced;
  return (
    <button type="button" className="motion-toggle" aria-pressed={!off}
      onClick={() => { setPref(off ? "full" : "reduced"); location.reload(); }}>
      Animations: {off ? "off" : "on"}
    </button>
  );
}
