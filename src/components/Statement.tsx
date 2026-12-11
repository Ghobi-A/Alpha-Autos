import { useEffect, useRef } from "react";
import { isReduced } from "../lib/motion";

const TEXT = "Over 20 years of trusted service in North London. We deal with the insurers, the assessors and the paperwork, so the only thing you have to do is tell us what happened.";

/** Scroll-scrubbed statement beside a looping clip from the spray booth.
 *  The clip plays only while on screen, and not at all with motion off. */
export default function Statement() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (isReduced()) { v.removeAttribute("autoplay"); v.pause(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <section className="statement" aria-label="About Alphas Auto">
      <div className="wrap statement-grid">
        <div>
          <p className="eyebrow">Why Alphas Auto</p>
          <p className="statement-text" data-scrub aria-label={TEXT}>
            {TEXT.split(" ").map((w, i) => (
              <span key={i} className={`sw${/insurers,|assessors|paperwork,/.test(w) ? " hl" : ""}`} aria-hidden="true">{w} </span>
            ))}
          </p>
        </div>
        <figure className="booth" data-booth>
          <div className="booth-frame">
            <video ref={video} src="./video/aston-booth.mp4" poster="./video/aston-booth-poster.webp"
              muted loop playsInline autoPlay preload="metadata" width={540} height={960}
              aria-label="Aston Martin bonnet freshly sprayed in gloss black in our booth, edges masked in orange tape" />
          </div>
          <figcaption><span className="job-tag">From our booth</span> Aston Martin, fresh gloss black</figcaption>
        </figure>
      </div>
    </section>
  );
}
