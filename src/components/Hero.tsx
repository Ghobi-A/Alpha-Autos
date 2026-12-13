import { BUSINESS } from "../lib/business";
import { useLinks } from "../lib/routes";
import { ICONS } from "./Icons";
import Magnet from "./Magnet";

const STRIP: [keyof typeof ICONS, string, string][] = [
  ["claims", "Accident claims", "accident-claims/"],
  ["bodywork", "Bodywork repairs", "accident-repairs/"],
  ["mechanical", "Mechanical repairs", "mechanical-repairs/"],
  ["mot", "MOT", "mot/"],
  ["diagnostics", "Diagnostics", "mechanical-repairs/#diagnostics"],
  ["reports", "Engineer’s reports", "engineers-reports/"],
];

/** The intro animation is CSS (styles.css, "Hero intro"): it starts at first paint, needs no
 *  JavaScript, and is skipped under reduced motion. */
export default function Hero() {
  const { asset, page } = useLinks();
  const { rating } = BUSINESS;
  return (
    <>
      <section id="top" className="hero" aria-labelledby="hero-title">
        <div className="hero-visual" aria-hidden="true">
          <span className="hero-slash" />
          <div className="hero-photo">
            {/* Phones and tablets show the photo as a short, wide band: give them a landscape crop. */}
            <picture>
              <source media="(max-width: 860px)" sizes="100vw"
                srcSet={`${asset("img/aston-martin-booth-wide-640.webp")} 640w, ${asset("img/aston-martin-booth-wide.webp")} 941w`} />
              <img
                src={asset("img/aston-martin-booth.webp")}
                srcSet={`${asset("img/aston-martin-booth-600.webp")} 600w, ${asset("img/aston-martin-booth-760.webp")} 760w, ${asset("img/aston-martin-booth.webp")} 941w`}
                sizes="56vw"
                alt="" width="941" height="1672" fetchPriority="high" decoding="async"
              />
            </picture>
          </div>
        </div>
        <div className="wrap hero-inner">
          <p className="eyebrow hero-eyebrow intro-fade" style={{ ["--d" as string]: "0.35s" }}>Accident claims &amp; repairs · Tottenham, N17</p>
          <h1 id="hero-title" className="hero-title">
            <span className="line"><span className="intro-line" style={{ ["--d" as string]: "0s" }}>Accident?</span></span>
            <span className="line"><span className="intro-line" style={{ ["--d" as string]: "0.09s" }}>We handle</span></span>
            <span className="line"><span className="intro-line" style={{ ["--d" as string]: "0.18s" }}>the rest<span className="accent">.</span></span></span>
          </h1>
          <p className="hero-lede intro-fade" style={{ ["--d" as string]: "0.45s" }}>From the accident to the repair, we manage your claim, liaise with your insurer and get you back on the road with minimum hassle.</p>
          <div className="hero-actions intro-fade" style={{ ["--d" as string]: "0.55s" }}>
            <Magnet><a className="btn btn-solid" href="#claim">Start a claim <span className="arrow" aria-hidden="true">→</span></a></Magnet>
            <a className="btn btn-ghost" href={BUSINESS.phones[0].href}><span className="sr-only">Call us on </span>{BUSINESS.phones[0].display}</a>
          </div>
          <p className="hero-rating intro-fade" style={{ ["--d" as string]: "0.65s" }}><span className="stars" aria-hidden="true">★★★★★</span> {rating.score} on Google · {rating.count} reviews</p>
        </div>
      </section>
      <nav className="wrap strip-wrap" aria-label="Our services">
        <ul className="strip">
          {STRIP.map(([id, label, href], i) => (
            <li key={id} className="intro-fade" style={{ ["--d" as string]: `${0.6 + i * 0.06}s` }}>
              <a href={page(href)}>
                <span className="strip-icon" aria-hidden="true">{ICONS[id]}</span>
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
