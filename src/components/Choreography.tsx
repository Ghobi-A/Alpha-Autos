/*
 * All scroll choreography in one GSAP context, started after hydration.
 * The prerendered page is complete and readable without it; every tween here
 * animates *from* a hidden state, so if JavaScript fails nothing stays hidden.
 * Under reduced motion it only finishes the hero intro and stops.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { isReduced } from "../lib/motion";

gsap.registerPlugin(ScrollTrigger);

export default function Choreography() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = isReduced();
    const done = () => root.classList.remove("intro-pending");

    if (reduced) { done(); return; }

    const ctx = gsap.context(() => {
      // Hero intro: lines rise from their masks, then the rest settles in.
      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, onStart: done });
      intro
        .from("[data-intro-line]", { yPercent: 110, rotate: 3, duration: 1.3, stagger: 0.09 })
        .from(".hero-photo", { clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)", duration: 1.6, ease: "expo.inOut" }, 0)
        .from(".hero-photo img", { scale: 1.25, duration: 2.2, ease: "expo.out" }, 0.2)
        .from(".hero-slash", { xPercent: 120, duration: 1.4, ease: "expo.inOut" }, 0.15)
        .from("[data-strip] li", { y: 30, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.7)
        .from("[data-intro]", { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.35)
        ;

      // Hero parallax out on scroll.
      gsap.to(".hero-title", { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-photo img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

      // Headings: words rise in sequence.
      gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
        gsap.from(el.querySelectorAll(".word-inner, p, footer"), {
          yPercent: 105, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.05,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      // Generic reveals, batched so rows entering together stagger.
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%", once: true,
        onEnter: (els) => gsap.from(els, { y: 36, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07, overwrite: true }),
      });

      // Statement: words ink in with scroll.
      const words = gsap.utils.toArray<HTMLElement>(".statement .sw");
      if (words.length) gsap.fromTo(words, { opacity: 0.12 }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: ".statement", start: "top 75%", end: "bottom 55%", scrub: true },
      });

      // Booth clip: rises and straightens as it scrolls in.
      gsap.fromTo(".booth-frame", { y: 80, rotate: 4, scale: 0.92 }, { y: -30, rotate: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".booth", start: "top bottom", end: "bottom 40%", scrub: true } });

      // Claim steps: the rail fills as you scroll past.
      gsap.fromTo(".steps-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 70%", end: "bottom 60%", scrub: true } });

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
        gsap.from(shot.querySelector(".shot-frame"), { clipPath: "inset(100% 0 0 0)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: shot, start: "top 85%", once: true } });
        gsap.fromTo(shot.querySelector("img"), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: "none", scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true } });
      });

      // Workshop reel: pinned and scrubbed sideways on wide screens.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 861px)", () => {
        const pin = document.querySelector<HTMLElement>("[data-reel]");
        const track = document.querySelector<HTMLElement>("[data-reel-track]");
        if (!pin || !track) return;
        pin.classList.add("is-pinned");
        const jobs = gsap.utils.toArray<HTMLElement>("[data-job]");
        const index = pin.querySelector<HTMLElement>("[data-reel-index]");
        const distance = () => track.scrollWidth - window.innerWidth;
        const tween = gsap.to(track, {
          x: () => -distance(), ease: "none",
          scrollTrigger: {
            trigger: pin, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
            onUpdate: (self) => {
              gsap.set("[data-reel-progress]", { scaleX: self.progress });
              if (index) index.textContent = String(Math.min(jobs.length, Math.round(self.progress * (jobs.length - 1)) + 1)).padStart(2, "0");
            },
          },
        });
        // Cards rise and images pan as they cross the screen.
        jobs.forEach((job) => {
          const img = job.querySelector("img");
          gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: "none", scrollTrigger: { trigger: job, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
          gsap.from(job, { y: 60, rotate: 2, opacity: 0.2, ease: "power2.out", scrollTrigger: { trigger: job, containerAnimation: tween, start: "left 95%", end: "left 60%", scrub: true } });
        });
        return () => pin.classList.remove("is-pinned");
      });

      // Counters.
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = parseFloat(el.dataset.count || "0");
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const state = { v: 0 };
        gsap.to(state, {
          v: end, duration: 1.8, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => { el.textContent = state.v.toFixed(decimals); },
        });
      });

      // Contact number: letters wave in.
      gsap.from(".contact-big", { yPercent: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".contact", start: "top 80%", once: true } });
    });

    const failsafe = window.setTimeout(done, 2500);
    return () => { clearTimeout(failsafe); ctx.revert(); };
  }, []);

  return null;
}
