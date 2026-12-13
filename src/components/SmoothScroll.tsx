/*
 * Lenis smooth scrolling driven from GSAP's ticker, so ScrollTrigger and the
 * glide agree. Loaded on demand and off under reduced motion (native scrolling).
 *
 * Also owns in-page links: smooth-scrolls to the target, offsets for the fixed
 * header, and moves keyboard focus there so the next Tab continues from the
 * section the visitor jumped to (WCAG 2.4.3).
 */
import { useEffect } from "react";
import { loadGsap, scrollToTarget, setLenis } from "../lib/anim";
import { useHydrated, useReduced } from "../lib/motion";
import { velocity } from "../lib/velocity";

function focusTarget(target: HTMLElement) {
  if (!target.matches("a[href],button,input,select,textarea,[tabindex]")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

export default function SmoothScroll() {
  const reduced = useReduced();
  const hydrated = useHydrated();

  useEffect(() => {
    if (!hydrated || reduced) return;
    let cancelled = false;
    let cleanup = () => {};
    Promise.all([loadGsap(), import("lenis")]).then(([{ gsap, ScrollTrigger }, { default: Lenis }]) => {
      if (cancelled) return;
      const instance = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false });
      setLenis(instance);
      instance.on("scroll", () => { ScrollTrigger.update(); velocity.emit(instance.velocity); });
      const tick = (time: number) => instance.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => { gsap.ticker.remove(tick); instance.destroy(); setLenis(null); };
    });
    return () => { cancelled = true; cleanup(); };
  }, [hydrated, reduced]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const id = decodeURIComponent(link.hash.slice(1));
      const target = id === "top" ? document.body : document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      history.pushState(null, "", link.hash);
      const header = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 72;
      if (id === "top") scrollToTarget(0);
      else scrollToTarget(target, -header - 16);
      focusTarget(id === "top" ? (document.querySelector<HTMLElement>("main") ?? target) : target);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
