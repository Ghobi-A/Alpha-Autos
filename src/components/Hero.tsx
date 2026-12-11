import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BUSINESS } from "../lib/business";
import { useHydrated, useReduced } from "../lib/motion";
import Magnet from "./Magnet";

// Three.js loads in the browser only, after first paint.
const FlowField = lazy(() => import("./FlowField"));

export default function Hero() {
  const hydrated = useHydrated();
  const reduced = useReduced();
  const surface = useRef<HTMLElement>(null);
  const [hasField, setHasField] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setHasField(document.documentElement.classList.contains("has-field")), []);

  return (
    <section ref={surface} className="hero" aria-labelledby="hero-title" data-cursor-zone>
      <div className={`hero-field${ready ? " is-ready" : ""}`} aria-hidden="true">
        {hydrated && hasField && (
          <Suspense fallback={null}><FlowField reduced={reduced} surface={surface} onReady={() => setReady(true)} /></Suspense>
        )}
        <img className="hero-car" src="./img/logo-car.webp" alt="" width="1200" height="225" />
      </div>
      <div className="wrap hero-inner">
        <p className="eyebrow hero-eyebrow" data-intro><span className="tick" />Bodywork &amp; mechanical specialists · North London</p>
        <h1 id="hero-title" className="hero-title">
          <span className="line"><span data-intro-line>Accident?</span></span>
          <span className="line"><span data-intro-line>We handle</span></span>
          <span className="line"><span data-intro-line>the rest<span className="accent">.</span></span></span>
        </h1>
        <div className="hero-foot">
          <p className="hero-lede" data-intro>From the accident to the repair, we manage your claim, liaise with your insurer and get you back on the road with the least hassle.</p>
          <div className="hero-actions" data-intro>
            <Magnet><a className="btn btn-solid" href="#claim">Start a claim <span className="arrow" aria-hidden="true">→</span></a></Magnet>
            <Magnet><a className="btn btn-ghost" href={BUSINESS.phones[1].href}>Call {BUSINESS.phones[1].display}</a></Magnet>
          </div>
        </div>
        <dl className="hero-meta" data-intro>
          <div><dt>Google rating</dt><dd><span className="stars" aria-hidden="true">★★★★★</span> {BUSINESS.rating.score} <small>({BUSINESS.rating.count} reviews)</small></dd></div>
          <div><dt>Coverage</dt><dd>Serving all of the UK</dd></div>
          <div><dt>Assessments</dt><dd>Audatex engineer’s reports</dd></div>
          <div><dt>While you wait</dt><dd>Replacement vehicles</dd></div>
        </dl>
      </div>
      <a className="scroll-cue" href="#services" aria-label="Scroll to services"><span /></a>
    </section>
  );
}
