import { BUSINESS, SERVICES } from "../lib/business";
import { useHydrated } from "../lib/motion";
import { useLinks } from "../lib/routes";
import MotionToggle from "./MotionToggle";

const BUILD_YEAR = new Date().getFullYear();

export default function Contact() {
  const { asset, page } = useLinks();
  // The prerendered year is the build year; after hydration use the visitor's clock.
  const year = useHydrated() ? new Date().getFullYear() : BUILD_YEAR;
  const office = BUSINESS.phones[0];
  const addresses = [BUSINESS.trading, BUSINESS.storage];

  return (
    <footer id="contact" className="contact" tabIndex={-1}>
      <div className="wrap">
        <div className="contact-top">
          <h2 className="eyebrow">Call the workshop</h2>
          <a className="contact-big" href={office.href}><span className="sr-only">Call </span><span className="cb-line">{office.display}</span></a>
          <a className="contact-mail" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
        </div>
        <div className="contact-cols">
          <div>
            <h3 className="list-title">Phone</h3>
            {BUSINESS.phones.map((p) => <p key={p.href}><span className="muted">{p.label}</span> <a href={p.href}>{p.display}</a></p>)}
          </div>
          {addresses.map((a) => (
            <div key={a.label}>
              <h3 className="list-title">{a.label}</h3>
              <address>{a.lines.map((l) => <span key={l} className="block">{l}</span>)}</address>
              <a className="link" href={a.map} target="_blank" rel="noopener noreferrer">Open in Google Maps<span className="sr-only">: {a.lines.join(", ")} (opens in a new tab)</span> <span aria-hidden="true">↗</span></a>
            </div>
          ))}
          <nav aria-label="Services">
            <h3 className="list-title">Services</h3>
            <ul className="footer-links">
              {SERVICES.filter((s) => !s.page.includes("#")).map((s) => <li key={s.id}><a href={page(s.page)}>{s.title}</a></li>)}
              <li><a href={page("engineers-reports/")}>Engineer’s reports</a></li>
            </ul>
          </nav>
        </div>
        <div className="contact-base">
          <img src={asset("img/logo-light.webp")} srcSet={`${asset("img/logo-light-340.webp")} 340w, ${asset("img/logo-light.webp")} 480w`} sizes="150px" alt="Alphas Auto Ltd" width="480" height="151" loading="lazy" decoding="async" />
          <div className="legal">
            <p>© {year} {BUSINESS.name}. Trading from {BUSINESS.trading.lines.join(", ")}.</p>
            {(BUSINESS.companyNumber || BUSINESS.registeredOffice) && (
              <p>
                {BUSINESS.companyNumber && <>Company number {BUSINESS.companyNumber}. </>}
                {BUSINESS.registeredOffice && <>Registered office: {BUSINESS.registeredOffice}.</>}
              </p>
            )}
          </div>
          <div className="base-links">
            <a href={page("privacy/")}>Privacy notice</a>
            <MotionToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
