import { SERVICES } from "../lib/business";
import { useLinks } from "../lib/routes";
import { ICONS } from "./Icons";
import Words from "./Words";

export default function Services() {
  const { page } = useLinks();
  return (
    <section id="services" className="section services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow" data-reveal>What we do</p>
          <h2 id="services-title" className="section-title" data-words><Words text="One garage for the whole repair." /></h2>
        </div>
        <ul className="service-list">
          {SERVICES.map((s) => (
            <li key={s.id} className="service" data-reveal>
              <span className="service-icon" aria-hidden="true">{ICONS[s.id]}</span>
              <h3 className="service-title"><a href={page(s.page)}>{s.title}</a></h3>
              <p className="service-text">{s.text}</p>
              <span className="service-arrow" aria-hidden="true">→</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
