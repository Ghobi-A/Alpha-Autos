import { useLinks } from "../lib/routes";
import Words from "./Words";

const STEPS = [
  { title: "Tell us what happened", text: "Fill in the short form below or call us. Five minutes, no jargon." },
  { title: "Send your evidence", text: "Photos of the damage, the third party’s details and anything else you have. We’ll tell you exactly what we need." },
  { title: "We handle the rest", text: "We liaise with your insurer, assess the damage, arrange a replacement vehicle and repair your car." },
];

const POINTS = ["Insurer liaison from start to finish", "Industry-standard Audatex assessments", "Replacement vehicles available", "Vehicle recovery arranged", "High-quality bodywork and mechanical repairs"];

export default function Claims() {
  const { asset, page } = useLinks();
  return (
    <section id="claims" className="section claims" aria-labelledby="claims-title">
      <div className="wrap claims-grid">
        <div className="claims-intro">
          <p className="eyebrow" data-reveal>Accident claim management</p>
          <h2 id="claims-title" className="section-title" data-words><Words text="Start your claim in three simple steps." /></h2>
          <ul className="ticks">
            {POINTS.map((p) => <li key={p} data-reveal><span className="tick" aria-hidden="true" />{p}</li>)}
          </ul>
          <figure className="claims-photo" data-shot>
            <div className="shot-frame">
              <img src={asset("img/tesla-y-recovery.webp")} srcSet={`${asset("img/tesla-y-recovery-800.webp")} 800w, ${asset("img/tesla-y-recovery.webp")} 1200w`}
                sizes="(max-width: 860px) 92vw, 46vw"
                alt="Blue Tesla Model Y strapped onto a recovery truck after a front-corner impact" width="1200" height="900" loading="lazy" decoding="async" />
            </div>
            <figcaption><span className="job-tag is-before">Recovery</span> Tesla Model Y, collected from the roadside. From here, it’s on us.</figcaption>
          </figure>
        </div>
        <div className="steps-col">
          <div className="steps-wrap" data-steps>
            <span className="steps-rail" aria-hidden="true"><span className="steps-fill" /></span>
            <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step" data-reveal>
                <span className="step-num" aria-hidden="true">{i + 1}</span>
                <div><h3>{s.title}</h3><p>{s.text}</p></div>
              </li>
            ))}
            </ol>
          </div>
          <div className="steps-cta" data-reveal>
            <a className="btn btn-solid" href="#claim" data-enquiry="accident-claim">Start a claim today <span className="arrow" aria-hidden="true">→</span></a>
            <a className="link-arrow" href={page("accident-claims/")}>How our claims service works <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
