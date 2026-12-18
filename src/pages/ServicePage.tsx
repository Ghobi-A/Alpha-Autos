import ClaimForm from "../components/ClaimForm";
import Faqs from "../components/Faqs";
import { ICONS } from "../components/Icons";
import type { ServicePage as Content } from "../content/services";
import { BUSINESS } from "../lib/business";
import { routeById, useLinks } from "../lib/routes";
import { reportPaymentUrl } from "../lib/reportPayment";

export default function ServicePage({ content: c }: { content: Content }) {
  const { asset, page, section } = useLinks();
  const office = BUSINESS.phones[0];
  const paymentUrl = c.id === "engineers-reports" ? reportPaymentUrl() : null;
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol><li><a href={page("")}>Home</a></li><li><a href={section("services")}>Services</a></li><li aria-current="page">{routeById(c.id).label}</li></ol>
          </nav>
          <div className="page-hero-grid">
            <div>
              <p className="eyebrow">{c.eyebrow}</p>
              <h1 id="page-title" className="page-title">{c.h1}</h1>
              <p className="page-lede">{c.lede}</p>
              <div className="hero-actions">
                <a className="btn btn-solid" href="#claim">{c.formTitle.replace(/\.$/, "")} <span className="arrow" aria-hidden="true">→</span></a>
                <a className="btn btn-ghost" href={office.href}><span className="sr-only">Call us on </span>{office.display}</a>
              </div>
            </div>
            <span className="page-icon" aria-hidden="true">{ICONS[c.icon]}</span>
          </div>
        </div>
      </section>

      <section className="section page-body" aria-label="About this service">
        <div className="wrap page-grid">
          <div className="prose">
            {c.intro.map((p) => <p key={p}>{p}</p>)}
            {c.sections?.map((s) => (
              <section key={s.id} id={s.id} className="prose-section" aria-labelledby={`${s.id}-title`}>
                <h2 id={`${s.id}-title`}>{s.title}</h2>
                {s.body.map((p) => <p key={p}>{p}</p>)}
                {s.list && <ul className="ticks">{s.list.map((l) => <li key={l}><span className="tick" aria-hidden="true" />{l}</li>)}</ul>}
                {s.links?.map((l) => <p key={l.href}><a className="link-arrow" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<span className="sr-only"> (opens in a new tab)</span> <span aria-hidden="true">↗</span></a></p>)}
              </section>
            ))}
          </div>
          <aside className="page-aside" aria-labelledby="included-title">
            <h2 id="included-title" className="list-title">{c.includedTitle}</h2>
            <ul className="ticks">{c.included.map((i) => <li key={i}><span className="tick" aria-hidden="true" />{i}</li>)}</ul>
            <div className="aside-call">
              <p>Speak to the workshop</p>
              <a href={office.href}>{office.display}</a>
              <span className="muted">{BUSINESS.trading.lines.join(", ")}</span>
            </div>
          </aside>
        </div>
      </section>

      {c.steps && (
        <section className="section page-steps" aria-labelledby="steps-title">
          <div className="wrap">
            <h2 id="steps-title" className="section-title">How it works</h2>
            <ol className="step-cards">
              {c.steps.map((s, i) => <li key={s.title} data-reveal><span className="step-num" aria-hidden="true">{i + 1}</span><h3>{s.title}</h3><p>{s.text}</p></li>)}
            </ol>
          </div>
        </section>
      )}

      {c.photos && (
        <section className="section page-photos" aria-labelledby="photos-title">
          <div className="wrap">
            <h2 id="photos-title" className="section-title">From our workshop</h2>
            <ul className="photo-grid">
              {c.photos.map((p) => (
                <li key={p.src} style={{ ["--ar" as string]: `${p.w} / ${p.h}` }}>
                  <figure>
                    <div className="job-frame"><img src={asset(`img/${p.src}.webp`)} alt={p.alt} width={p.w} height={p.h} loading="lazy" decoding="async" /></div>
                    <figcaption><span className={`job-tag${p.tag === "Damage in" ? " is-before" : ""}`}>{p.tag}</span> {p.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Faqs faqs={c.faqs} title="Questions about this service" />

      <nav className="section related" aria-labelledby="related-title">
        <div className="wrap">
          <h2 id="related-title" className="list-title">Related services</h2>
          <ul className="related-list">
            {c.related.map((id) => { const r = routeById(id); return <li key={id}><a href={page(r.path)}>{r.label} <span aria-hidden="true">→</span></a></li>; })}
          </ul>
        </div>
      </nav>

      {paymentUrl && (
        <section className="section" aria-labelledby="report-payment-title">
          <div className="wrap narrow">
            <h2 id="report-payment-title" className="section-title">Pay for your engineer’s report</h2>
            <p className="page-lede">£120 once, with no VAT added. Submit your enquiry and email your vehicle photographs first. If you have already sent your details but have not paid, use Stripe’s secure checkout below. Please do not pay twice.</p>
            <a className="btn btn-solid" href={paymentUrl}>Pay £120 <span className="arrow" aria-hidden="true">→</span></a>
          </div>
        </section>
      )}
      <ClaimForm defaultType={c.enquiry} title={c.formTitle} lede={c.id === "engineers-reports" ? "Submit your contact and vehicle details below, and email your vehicle photographs to " + BUSINESS.email + " with your registration number. Your professional report costs £120, with a 24-hour turnaround." : undefined} />
    </>
  );
}
