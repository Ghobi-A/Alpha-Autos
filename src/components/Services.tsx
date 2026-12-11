import { SERVICES } from "../lib/business";
import Words from "./Words";

export default function Services() {
  return (
    <section id="services" className="section services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow" data-reveal><span className="num">01</span> What we do</p>
          <h2 id="services-title" className="section-title" data-words><Words text="One garage for the whole repair." /></h2>
        </div>
        <ol className="service-list">
          {SERVICES.map((s, i) => (
            <li key={s.id} className="service" data-reveal>
              <span className="service-num">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="service-title">{s.title}</h3>
              <p className="service-text">{s.text}</p>
              <span className="service-arrow" aria-hidden="true">↗</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
