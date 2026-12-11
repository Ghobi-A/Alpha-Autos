import { BUSINESS } from "../lib/business";
import MotionToggle from "./MotionToggle";

export default function Contact() {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className="contact">
      <div className="wrap">
        <div className="contact-top">
          <p className="eyebrow"><span className="num">07</span> Contact</p>
          <a className="contact-big" href={BUSINESS.phones[0].href} data-cursor="Call">
            <span className="cb-line">{BUSINESS.phones[0].display}</span>
          </a>
          <a className="contact-mail" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
        </div>
        <div className="contact-cols">
          <div>
            <h3 className="list-title">Phone</h3>
            {BUSINESS.phones.map((p) => <p key={p.href}><span className="muted">{p.label}</span> <a href={p.href}>{p.display}</a></p>)}
          </div>
          {[BUSINESS.trading, BUSINESS.storage].map((a) => (
            <div key={a.label}>
              <h3 className="list-title">{a.label}</h3>
              <p>{a.lines.map((l) => <span key={l} className="block">{l}</span>)}</p>
              <a className="link" href={a.map} target="_blank" rel="noopener">Open in Maps ↗</a>
            </div>
          ))}
          <div>
            <h3 className="list-title">Services</h3>
            <p className="muted">Accident claims · Bodywork · Mechanical · MOT · Diagnostics · Engineer’s reports · Recovery</p>
            <p><strong>Serving all of the UK</strong></p>
          </div>
        </div>
        <div className="contact-base">
          <img src="./img/logo.webp" alt="Alphas Auto Ltd" width="150" height="47" loading="lazy" />
          <p>© {year} Alphas Auto Ltd. All rights reserved.</p>
          <MotionToggle />
        </div>
      </div>
    </footer>
  );
}
