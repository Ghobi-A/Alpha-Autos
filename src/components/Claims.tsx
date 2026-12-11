import Words from "./Words";

const STEPS = [
  { title: "Tell us what happened", text: "Fill in the short form below or call us. Five minutes, no jargon." },
  { title: "Send your evidence", text: "Photos of the damage, the third party’s details and anything else you have. We’ll tell you exactly what we need." },
  { title: "We handle the rest", text: "We liaise with your insurer, assess the damage, arrange a replacement vehicle and repair your car." },
];

const POINTS = ["Insurer liaison from start to finish", "Industry-standard Audatex assessments", "Replacement vehicles available", "Vehicle recovery arranged", "High-quality bodywork and mechanical repairs"];

export default function Claims() {
  return (
    <section id="claims" className="section claims" aria-labelledby="claims-title">
      <div className="wrap claims-grid">
        <div className="claims-intro">
          <p className="eyebrow" data-reveal>Accident claim management</p>
          <h2 id="claims-title" className="section-title" data-words><Words text="Start your claim in three simple steps." /></h2>
          <ul className="ticks" data-reveal-group>
            {POINTS.map((p) => <li key={p} data-reveal><span className="tick" aria-hidden="true" />{p}</li>)}
          </ul>
          <figure className="claims-photo" data-shot>
            <div className="shot-frame"><img src="./img/tesla-y-recovery.webp" alt="Blue Tesla Model Y strapped onto a recovery truck after a front-corner impact" width="1200" height="900" loading="lazy" decoding="async" /></div>
            <figcaption><span className="job-tag is-before">Recovery</span> Tesla Model Y, collected from the roadside. From here, it’s on us.</figcaption>
          </figure>
        </div>
        <ol className="steps" data-steps>
          <span className="steps-rail" aria-hidden="true"><span className="steps-fill" /></span>
          {STEPS.map((s, i) => (
            <li key={s.title} className="step" data-reveal>
              <span className="step-num">{i + 1}</span>
              <div><h3>{s.title}</h3><p>{s.text}</p></div>
            </li>
          ))}
          <li className="step step-cta" data-reveal><a className="btn btn-solid" href="#claim">Start a claim today <span className="arrow" aria-hidden="true">→</span></a></li>
        </ol>
      </div>
    </section>
  );
}
