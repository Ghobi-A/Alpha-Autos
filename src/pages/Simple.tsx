import { BUSINESS } from "../lib/business";
import { useLinks } from "../lib/routes";

/** /thanks/: where the claim handler sends people after a no-JavaScript submission. */
export function Thanks() {
  const { page } = useLinks();
  const [office, mobile] = BUSINESS.phones;
  return (
    <section className="section legal-page" aria-labelledby="page-title">
      <div className="wrap narrow">
        <p className="eyebrow">Enquiry sent</p>
        <h1 id="page-title" className="page-title">Thank you.</h1>
        <p className="page-lede">Your details have been sent to Alphas Auto. We’ll call you back as soon as we can.</p>
        <p>If it’s urgent, call <a href={office.href}>{office.display}</a> or <a href={mobile.href}>{mobile.display}</a>.</p>
        <p><a className="btn btn-solid" href={page("")}>Back to the home page</a></p>
      </div>
    </section>
  );
}

/** 404.html: GitHub Pages serves it for any missing URL. */
export function NotFound() {
  const { page, claim } = useLinks();
  const office = BUSINESS.phones[0];
  return (
    <section className="section legal-page" aria-labelledby="page-title">
      <div className="wrap narrow">
        <p className="eyebrow">Error 404</p>
        <h1 id="page-title" className="page-title">We can’t find that page.</h1>
        <p className="page-lede">It may have moved. Try one of these, or call the workshop on <a href={office.href}>{office.display}</a>.</p>
        <ul className="related-list">
          <li><a href={page("")}>Home <span aria-hidden="true">→</span></a></li>
          <li><a href={page("accident-claims/")}>Accident claims <span aria-hidden="true">→</span></a></li>
          <li><a href={page("accident-repairs/")}>Accident repairs &amp; bodywork <span aria-hidden="true">→</span></a></li>
          <li><a href={page("mot/")}>MOT <span aria-hidden="true">→</span></a></li>
          <li><a href={claim}>Start a claim <span aria-hidden="true">→</span></a></li>
        </ul>
      </div>
    </section>
  );
}
