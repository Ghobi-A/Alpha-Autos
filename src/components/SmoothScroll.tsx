import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { useEffect, useRef, type ReactNode } from "react";
import { isReduced, useHydrated, useReduced } from "../lib/motion";
import { velocity } from "../lib/velocity";

gsap.registerPlugin(ScrollTrigger);

/** Wires the live Lenis instance into ScrollTrigger, the velocity bus and in-page links. */
function LenisBridge() {
  const lenis = useLenis((instance) => {
    ScrollTrigger.update();
    velocity.emit(instance.velocity);
  });

  useEffect(() => {
    if (!lenis) return;
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey) return;
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      history.pushState(null, "", link.hash);
      const header = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 72;
      lenis.scrollTo(target.id === "top" ? 0 : target, { offset: target.id === "top" ? 0 : -header - 24, duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lenis]);

  return null;
}

/** Lenis smooth scrolling driven from GSAP's ticker so ScrollTrigger and the glide agree.
 *  Off under reduced motion (native scrolling instead). Mounted beside the page, never around it. */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReduced();
  const hydrated = useHydrated();
  const lenisRef = useRef<LenisRef>(null);
  const smooth = hydrated && !reduced && !isReduced();

  useEffect(() => {
    if (!smooth) return;
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, [smooth]);

  return (
    <>
      {smooth && (
        <ReactLenis root ref={lenisRef} options={{ lerp: 0.09, smoothWheel: true, autoRaf: false }}>
          <LenisBridge />
        </ReactLenis>
      )}
      {children}
    </>
  );
}
