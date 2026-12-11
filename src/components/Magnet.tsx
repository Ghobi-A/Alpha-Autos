import { gsap } from "gsap";
import { useEffect, useRef, type ReactNode } from "react";
import { isReduced } from "../lib/motion";

/** Pulls its child towards a fine pointer within `padding` px, springing back on leave. */
export default function Magnet({ children, padding = 50, strength = 3.5, max = 14, className = "" }:
  { children: ReactNode; padding?: number; strength?: number; max?: number; className?: string }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const w = wrap.current, el = inner.current;
    if (!w || !el || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const toX = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
    const toY = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
    const move = (e: PointerEvent) => {
      if (isReduced()) return;
      const r = w.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const outside = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2));
      if (outside > padding) { toX(0); toY(0); return; }
      const clamp = (v: number) => Math.max(-max, Math.min(max, v / strength));
      toX(clamp(dx)); toY(clamp(dy));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [padding, strength, max]);

  return <span ref={wrap} className={`magnet ${className}`}><span ref={inner} className="magnet-inner">{children}</span></span>;
}
