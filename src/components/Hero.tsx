import { BUSINESS, SERVICES } from "../lib/business";
import { ICONS } from "./Icons";
import Magnet from "./Magnet";

const STRIP: [string, string][] = [["claims", "Accident claims"], ["bodywork", "Bodywork repairs"], ["mechanical", "Mechanical repairs"], ["mot", "MOT"], ["diagnostics", "Diagnostics"], ["reports", "Engineer’s reports"]];

export default function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-visual" aria-hidden="true">
          <span className="hero-slash" />
          <div className="hero-photo"><img src="./img/tesla-finished.webp" alt="" width="680" height="510" fetchPriority="high" /></div>
        </div>
        <div className="wrap hero-inner">
          <p className="eyebrow hero-eyebrow" data-intro>Fast &amp; reliable</p>
          <h1 id="hero-title" className="hero-title">
            <span className="line"><span data-intro-line>Accident?</span></span>
            <span className="line"><span data-intro-line>We handle</span></span>
            <span className="line"><span data-intro-line>the rest<span className="accent">.</span></span></span>
          </h1>
          <p className="hero-lede" data-intro>From the accident to the repair, we manage your claim, liaise with your insurer and get you back on the road with minimum hassle.</p>
          <div className="hero-actions" data-intro>
            <Magnet><a className="btn btn-solid" href="#claim">Start a claim <span className="arrow" aria-hidden="true">→</span></a></Magnet>
            <Magnet><a className="btn btn-ghost" href="#services">Our services</a></Magnet>
          </div>
          <p className="hero-rating" data-intro><span className="stars" aria-hidden="true">★★★★★</span> {BUSINESS.rating.score} on Google · {BUSINESS.rating.count} reviews</p>
        </div>
      </section>
      <nav className="wrap strip-wrap" aria-label="Services">
        <ul className="strip" data-strip>
          {STRIP.map(([id, label]) => (
            <li key={id}>
              <a href={id === "claims" ? "#claims" : id === "reports" ? "#reports" : "#services"} title={SERVICES.find((s) => s.id === id)?.text}>
                <span className="strip-icon">{ICONS[id]}</span>
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
