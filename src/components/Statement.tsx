import { useEffect, useRef, useState } from "react";
import { BUSINESS } from "../lib/business";
import { useHydrated, useReduced } from "../lib/motion";
import { useLinks } from "../lib/routes";

const TEXT = `${BUSINESS.claims.years.text} in North London. We deal with the insurers, the assessors and the paperwork, so the only thing you have to do is tell us what happened.`;
const HIGHLIGHT = /^(insurers,|assessors|paperwork,)$/;

/** Statement beside a looping clip from the spray booth.
 *  The clip downloads nothing until it is near the screen, plays only while visible
 *  (and the tab is visible), never plays under reduced motion, and has a pause button. */
export default function Statement() {
  const { asset } = useLinks();
  const hydrated = useHydrated();
  const reduced = useReduced();
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (reduced || paused) { v.pause(); return; }
    let inView = false;
    const update = () => { if (inView && !document.hidden) v.play().catch(() => {}); else v.pause(); };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); }, { threshold: 0.25 });
    io.observe(v);
    document.addEventListener("visibilitychange", update);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [reduced, paused]);

  return (
    <section className="statement" aria-labelledby="statement-title">
      <div className="wrap statement-grid">
        <div>
          <h2 id="statement-title" className="eyebrow">Why Alphas Auto</h2>
          <p className="statement-text">
            <span className="sr-only">{TEXT}</span>
            <span aria-hidden="true">
              {TEXT.split(" ").map((w, i) => <span key={i} className={`sw${HIGHLIGHT.test(w) ? " hl" : ""}`}>{w} </span>)}
            </span>
          </p>
        </div>
        <figure className="booth">
          <div className="booth-frame">
            {/* A lazy <img> instead of the video's poster attribute: browsers fetch posters
                straight away, and this one is far below the fold. */}
            <img className="booth-poster" src={asset("video/aston-booth-poster.webp")} alt="" width={540} height={960} loading="lazy" decoding="async" />
            <video ref={video} src={asset("video/aston-booth.mp4")}
              muted loop playsInline preload="none" width={540} height={960}
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
              aria-label="Aston Martin bonnet freshly sprayed in gloss black in our booth, edges masked in orange tape" />
            {hydrated && !reduced && (
              <button type="button" className="video-toggle" aria-pressed={paused}
                onClick={() => setPaused((p) => !p)}>
                <span className="sr-only">{paused || !playing ? "Play" : "Pause"} spray booth video</span>
                <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                  {paused || !playing ? <path d="M6 4l10 6-10 6z" /> : <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" />}
                </svg>
              </button>
            )}
          </div>
          <figcaption><span className="job-tag">From our booth</span> Aston Martin, fresh gloss black</figcaption>
        </figure>
      </div>
    </section>
  );
}
