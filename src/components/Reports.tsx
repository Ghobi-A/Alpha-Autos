import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { BUSINESS } from "../lib/business";
import { useHydrated, useReduced } from "../lib/motion";
import { useLinks } from "../lib/routes";
import Words from "./Words";

// The WebGL field loads in the browser only, when the band is near, and not at all
// on data-saver connections or low-memory devices.
const FlowField = lazy(() => import("./FlowField"));

const WHY = ["Fast, detailed reports", "Trusted by garages and body shops", "Accurate repair estimates", BUSINESS.claims.insuranceApproved.text];
const FOR = ["Body workshops & garages", "Private clients and individual drivers", "Insurance & accident claim cases", "On-site inspections: we come to you"];

function canDrawField() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return !nav.connection?.saveData && (nav.deviceMemory ?? 8) >= 2 && "IntersectionObserver" in window && "ResizeObserver" in window;
}

export default function Reports() {
  const hydrated = useHydrated();
  const reduced = useReduced();
  const { page } = useLinks();
  const band = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = band.current;
    if (!el || !canDrawField()) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="reports" className="section reports" aria-labelledby="reports-title">
      <div className="wrap">
        <div ref={band} className={`reports-band${ready ? " is-ready" : ""}`} data-reveal>
          <div className="band-field" aria-hidden="true">
            {hydrated && near && <Suspense fallback={null}><FlowField reduced={reduced} surface={band} ink="#ffffff" fade={0.55} onReady={onReady} /></Suspense>}
          </div>
          <div className="reports-head">
            <p className="eyebrow eyebrow-light">Vehicle assessor</p>
            <h2 id="reports-title" className="section-title" data-words><Words text="Engineer’s reports on the Audatex platform." /></h2>
            <p className="reports-lede">Damage inspections and itemised, insurance-ready repair estimates, built on the industry-standard Audatex system, for accident claims, garages and private clients.</p>
            <div className="reports-actions">
              <a className="btn btn-solid" href="#claim" data-enquiry="engineers-report">Book an inspection <span className="arrow" aria-hidden="true">→</span></a>
              <a className="link-light" href={page("engineers-reports/")}>About our reports <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <div className="reports-lists">
            <div>
              <h3 className="list-title">Why choose us</h3>
              <ul>{WHY.map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
            <div>
              <h3 className="list-title">We provide reports for</h3>
              <ul>{FOR.map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
          </div>
          <svg className="reports-lines" viewBox="0 0 600 200" aria-hidden="true" focusable="false" preserveAspectRatio="none">
            <path d="M0 160 C 150 160, 220 40, 380 40 S 560 120, 600 110" />
            <path d="M0 180 C 170 180, 240 70, 390 70 S 560 140, 600 135" />
          </svg>
        </div>
      </div>
    </section>
  );
}
