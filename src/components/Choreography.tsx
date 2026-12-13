/*
 * Scroll choreography, started after hydration once GSAP has loaded.
 *
 * Rules that keep it safe:
 * - The prerendered page is complete and readable without any of this.
 * - Only content still below the fold is hidden for a reveal, so nothing the
 *   visitor can already see blinks out and back in.
 * - Under reduced motion none of it runs (and GSAP isn't even downloaded).
 * - The hero intro is CSS (styles.css), so first paint never waits for JS.
 */
import { useEffect } from "react";
import { loadGsap, scrollToTarget } from "../lib/anim";
import { isReduced } from "../lib/motion";
import { velocity } from "../lib/velocity";

/** Scroll distance per pixel of sideways reel travel: under 1 shortens the pinned section. */
const REEL_SCROLL_RATIO = 0.75;

export default function Choreography() {
  useEffect(() => {
    if (isReduced()) return;
    let revert = () => {};
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
      const listeners: (() => void)[] = [];
      // Not every page has every section; GSAP warns about missing targets, so check first.
      const has = (selector: string) => document.querySelector(selector) !== null;

      const ctx = gsap.context(() => {
        // Hero photo eases in slightly as you scroll away (scale only, so no gap opens at its edges).
        if (document.querySelector(".hero-photo img")) {
          gsap.fromTo(".hero-photo img", { scale: 1.02 }, { scale: 1.1, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
        }

        // Headings: words rise in sequence.
        gsap.utils.toArray<HTMLElement>("[data-words]").filter(below).forEach((el) => {
          const parts = el.querySelectorAll(".word-inner, p, footer");
          if (!parts.length) return;
          gsap.set(parts, { yPercent: 105, opacity: 0 });
          ScrollTrigger.create({
            trigger: el, start: "top 88%", once: true,
            onEnter: () => gsap.to(parts, { yPercent: 0, opacity: 1, duration: 1.05, ease: "expo.out", stagger: 0.045 }),
          });
        });

        // Generic reveals, batched so rows entering together stagger.
        const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]").filter(below);
        if (reveals.length) {
          gsap.set(reveals, { y: 32, opacity: 0 });
          ScrollTrigger.batch(reveals, {
            start: "top 90%", once: true,
            onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.95, ease: "expo.out", stagger: 0.07, overwrite: true }),
          });
        }

        // Statement: words ink in from a grey that is already readable (3:1+), never invisible.
        const words = gsap.utils.toArray<HTMLElement>(".statement .sw:not(.hl)");
        if (words.length) gsap.fromTo(words, { color: "#8c8883" }, {
          color: "#141414", ease: "none", stagger: 0.1,
          scrollTrigger: { trigger: ".statement", start: "top 75%", end: "center 50%", scrub: true },
        });

        // Booth clip straightens as it scrolls in. It pivots on its base, so it never covers its caption.
        if (has(".booth-frame")) gsap.fromTo(".booth-frame", { rotate: 3, scale: 0.94 }, { rotate: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".booth", start: "top bottom", end: "center 55%", scrub: true } });

        // Claim steps: the rail fills as you scroll past.
        if (has(".steps-fill") && has("[data-steps]")) gsap.fromTo(".steps-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 70%", end: "bottom 60%", scrub: true } });

        // Reports band: curves draw in.
        gsap.utils.toArray<SVGPathElement>(".reports-lines path").forEach((path, i) => {
          const len = path.getTotalLength();
          gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
            strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", delay: i * 0.2,
            scrollTrigger: { trigger: ".reports-band", start: "top 75%", once: true },
          });
        });

        // Photo frames unmask, images drift inside them.
        gsap.utils.toArray<HTMLElement>("[data-shot]").forEach((shot) => {
          const frame = shot.querySelector(".shot-frame");
          const img = shot.querySelector("img");
          if (frame && below(shot)) gsap.from(frame, { clipPath: "inset(100% 0 0 0)", duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: shot, start: "top 85%", once: true } });
          if (img) gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: "none", scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // Marquee: moves with the scroll (not on its own), leans with scroll speed.
        const tracks = gsap.utils.toArray<HTMLElement>(".marquee-track");
        if (tracks.length) tracks.forEach((track, i) => {
          gsap.fromTo(track, { xPercent: i % 2 ? -30 : 0 }, { xPercent: i % 2 ? 0 : -30, ease: "none", scrollTrigger: { trigger: ".marquee", start: "top bottom", end: "bottom top", scrub: 0.4 } });
        });
        if (tracks.length) {
          const skew = gsap.quickTo(tracks, "skewX", { duration: 0.5, ease: "power3" });
          let settle = 0;
          listeners.push(velocity.on((v) => {
            skew(gsap.utils.clamp(-6, 6, -v * 0.3));
            clearTimeout(settle);
            settle = window.setTimeout(() => skew(0), 140);
          }));
        }

        // Workshop reel: pinned and scrubbed sideways on wide screens.
        const mm = gsap.matchMedia();
        mm.add("(min-width: 861px)", () => {
          const pin = document.querySelector<HTMLElement>("[data-reel]");
          const reel = document.querySelector<HTMLElement>(".reel");
          const track = document.querySelector<HTMLElement>("[data-reel-track]");
          if (!pin || !reel || !track) return;
          pin.classList.add("is-pinned");
          const jobs = gsap.utils.toArray<HTMLElement>("[data-job]");
          const index = pin.querySelector<HTMLElement>("[data-reel-index]");
          const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
          const tween = gsap.to(track, {
            x: () => -distance(), ease: "none",
            scrollTrigger: {
              trigger: pin, start: "top top", end: () => `+=${distance() * REEL_SCROLL_RATIO}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
              onUpdate: (self) => {
                gsap.set("[data-reel-progress]", { scaleX: self.progress });
                if (index) index.textContent = String(Math.min(jobs.length, Math.round(self.progress * (jobs.length - 1)) + 1)).padStart(2, "0");
              },
            },
          });
          const st = tween.scrollTrigger!;
          // Cards rise and images pan as they cross the screen.
          jobs.forEach((job) => {
            const img = job.querySelector("img");
            if (img) gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: job, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
            gsap.from(job, { y: 50, rotate: 1.5, opacity: 0.25, ease: "power2.out", scrollTrigger: { trigger: job, containerAnimation: tween, start: "left 95%", end: "left 62%", scrub: true } });
          });

          // Keyboard: arrow keys step through the photos; focusing the closing link brings it into view.
          const step = () => ((jobs[0]?.offsetWidth ?? 400) + 24) * REEL_SCROLL_RATIO;
          const onKey = (event: KeyboardEvent) => {
            const targets: Record<string, () => number> = {
              ArrowRight: () => Math.min(st.end, window.scrollY + step()),
              ArrowLeft: () => Math.max(st.start, window.scrollY - step()),
              Home: () => st.start,
              End: () => st.end,
            };
            const to = targets[event.key];
            if (!to || event.altKey || event.ctrlKey || event.metaKey) return;
            event.preventDefault();
            scrollToTarget(to());
          };
          const onFocus = (event: FocusEvent) => {
            if ((event.target as HTMLElement).closest(".job-end")) scrollToTarget(st.end);
          };
          reel.addEventListener("keydown", onKey);
          track.addEventListener("focusin", onFocus);
          return () => {
            pin.classList.remove("is-pinned");
            reel.removeEventListener("keydown", onKey);
            track.removeEventListener("focusin", onFocus);
          };
        });

        // Contact number rises in.
        const big = document.querySelector(".contact-big");
        if (big && below(big)) gsap.from(big, { yPercent: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: big.closest(".contact") ?? big, start: "top 80%", once: true } });
      });

      // Images and fonts can change heights after start; keep trigger positions honest.
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh, { once: true });
      document.fonts?.ready.then(refresh).catch(() => {});

      revert = () => { listeners.forEach((off) => off()); window.removeEventListener("load", refresh); ctx.revert(); };
    });

    return () => { cancelled = true; revert(); };
  }, []);

  return null;
}
