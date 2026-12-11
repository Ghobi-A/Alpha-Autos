import { useEffect, useRef } from "react";
import Words from "./Words";

const JOBS = [
  { src: "bmw-m5-damage", w: 800, h: 600, tag: "Damage in", title: "BMW M5", note: "Rear quarter and bumper impact" },
  { src: "mercedes-front-damage", w: 430, h: 330, tag: "Damage in", title: "Mercedes A-Class", note: "Front bumper and wing damage" },
  { src: "audi-tt-damage", w: 680, h: 510, tag: "Damage in", title: "Audi TT", note: "Side impact across both doors and the sill" },
  { src: "mercedes-wheel-damage", w: 382, h: 510, tag: "Damage in", title: "Mercedes A-Class", note: "Kerb strike to the wheel and sill" },
  { src: "mercedes-finished", w: 382, h: 510, tag: "Finished", title: "Mercedes A-Class", note: "Repaired, refinished and returned" },
  { src: "mercedes-rear-finished", w: 382, h: 510, tag: "Finished", title: "Mercedes A-Class", note: "Rear quarter, colour-matched" },
  { src: "tesla-masked-detail", w: 287, h: 510, tag: "Prep", title: "Tesla Model 3", note: "Masked and taped for paint" },
  { src: "tesla-booth", w: 382, h: 510, tag: "In the booth", title: "Tesla Model 3", note: "Refinished in our spray booth" },
  { src: "tesla-finished", w: 680, h: 510, tag: "Finished", title: "Tesla Model 3", note: "Out of the booth, back in the workshop" },
  { src: "tesla-rear-finished", w: 382, h: 510, tag: "Finished", title: "Tesla Model 3", note: "Ready for collection" },
  { src: "wheel-refurb", w: 287, h: 510, tag: "Wheels", title: "Alloy refurbishment", note: "Refinished in gloss black" },
  { src: "skoda-mot", w: 382, h: 510, tag: "MOT & mechanical", title: "Skoda Octavia", note: "On the ramp for its MOT" },
];

/** Pinned horizontal reel on desktop (GSAP drives it from Choreography);
 *  a native swipeable row on phones and with motion off. */
export default function Gallery() {
  const reel = useRef<HTMLDivElement>(null);

  // Native sideways scrolling (phones, motion off) keeps the counter and bar in step.
  useEffect(() => {
    const el = reel.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      const progress = max > 0 ? el.scrollLeft / max : 0;
      const bar = document.querySelector<HTMLElement>("[data-reel-progress]");
      const index = document.querySelector<HTMLElement>("[data-reel-index]");
      if (bar) bar.style.transform = `scaleX(${progress})`;
      if (index) index.textContent = String(Math.round(progress * (JOBS.length - 1)) + 1).padStart(2, "0");
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="work" className="gallery" aria-labelledby="work-title">
      <div className="gallery-pin" data-reel>
        <div className="wrap gallery-head">
          <div>
            <p className="eyebrow" data-reveal>From the workshop</p>
            <h2 id="work-title" className="section-title" data-words><Words text="Prepped, masked, painted properly." /></h2>
          </div>
          <div className="reel-meta" aria-hidden="true">
            <span className="reel-count"><span data-reel-index>01</span> / {String(JOBS.length).padStart(2, "0")}</span>
            <span className="reel-bar"><span data-reel-progress /></span>
          </div>
        </div>
        <div ref={reel} className="reel" tabIndex={0} aria-label="Workshop photos, scroll sideways">
          <ol className="reel-track" data-reel-track>
            {JOBS.map((j, i) => (
              <li key={j.src} className="job" data-job style={{ ["--ar" as string]: `${j.w} / ${j.h}` }}>
                <figure>
                  <div className="job-frame"><img src={`./img/${j.src}.webp`} alt={`${j.title}: ${j.note.toLowerCase()}`} width={j.w} height={j.h} loading={i < 3 ? "eager" : "lazy"} decoding="async" /></div>
                  <figcaption>
                    <span className={`job-tag${j.tag === "Damage in" ? " is-before" : ""}`}>{j.tag}</span>
                    <strong>{j.title}</strong>
                    <span className="job-note">{j.note}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
            <li className="job job-end">
              <p>Your car next?</p>
              <a className="btn btn-solid" href="#claim">Start a claim <span className="arrow" aria-hidden="true">→</span></a>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
