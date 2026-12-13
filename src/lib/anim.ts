/*
 * GSAP, ScrollTrigger and Lenis are loaded on demand, after hydration and only
 * when motion is allowed. Nothing on the page waits for them: the prerendered
 * content is complete and the hero intro is pure CSS.
 */
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

export type Gsap = { gsap: typeof GsapType; ScrollTrigger: typeof ScrollTriggerType };

let gsapPromise: Promise<Gsap> | null = null;
export function loadGsap(): Promise<Gsap> {
  gsapPromise ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
  });
  return gsapPromise;
}

/** The live Lenis instance, when smooth scrolling is on (null under reduced motion). */
let lenis: Lenis | null = null;
export const getLenis = () => lenis;
export const setLenis = (instance: Lenis | null) => { lenis = instance; };

/** Scroll to a y position or element, through Lenis when it is running. */
export function scrollToTarget(target: number | HTMLElement, offset = 0) {
  if (lenis) { lenis.scrollTo(target, { offset, duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) }); return; }
  const y = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top: y, behavior: document.documentElement.hasAttribute("data-reduced") ? "auto" : "smooth" });
}
