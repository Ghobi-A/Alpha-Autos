import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { isReduced } from "../lib/motion";
import { velocity } from "../lib/velocity";

const ROWS = [
  ["Accident claims", "Bodywork", "Respray", "Mechanical", "MOT", "Diagnostics"],
  ["Insurer liaison", "Recovery", "Replacement cars", "Audatex reports", "Repair estimates", "Inspections"],
];

/** Two endless rows. Scroll speed drives their speed and skew; scrolling up reverses them. */
export default function Marquee() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || isReduced()) return;
    const tracks = Array.from(el.querySelectorAll<HTMLElement>(".marquee-track"));
    const tweens = tracks.map((track, i) =>
      gsap.fromTo(track, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 38, ease: "none", repeat: -1 }));
    const skew = gsap.quickTo(tracks, "skewX", { duration: 0.5, ease: "power3" });
    let dir = 1;
    const off = velocity.on((v) => {
      if (Math.abs(v) > 0.5) dir = Math.sign(v);
      const boost = 1 + Math.min(Math.abs(v) / 6, 8);
      tweens.forEach((t) => gsap.to(t, { timeScale: dir * boost, duration: 0.3, overwrite: true }));
      skew(gsap.utils.clamp(-8, 8, -v * 0.35));
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        tweens.forEach((t) => gsap.to(t, { timeScale: dir, duration: 1.2, overwrite: true }));
        skew(0);
      }, 140);
    });
    let settle = 0;
    return () => { off(); clearTimeout(settle); tweens.forEach((t) => t.kill()); };
  }, []);

  return (
    <div ref={root} className="marquee" aria-hidden="true">
      {ROWS.map((row, r) => (
        <div key={r} className={`marquee-row${r % 2 ? " is-outline" : ""}`}>
          <div className="marquee-track">
            {[0, 1].map((copy) => row.map((item) => (
              <span key={`${copy}-${item}`} className="marquee-item">{item}<i className="marquee-sep" /></span>
            )))}
          </div>
        </div>
      ))}
    </div>
  );
}
