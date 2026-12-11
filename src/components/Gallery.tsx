import Words from "./Words";

const SHOTS = [
  { src: "./img/tesla-masked.webp", alt: "White Tesla masked with orange tape in the spray booth", w: 418, h: 743, cls: "tall" },
  { src: "./img/spray-painter.webp", alt: "Technician in protective suit spraying a car panel", w: 418, h: 300, cls: "wide" },
  { src: "./img/tesla-rear.webp", alt: "Rear of a white Tesla prepared for paint", w: 418, h: 520, cls: "mid" },
];

export default function Gallery() {
  return (
    <section id="work" className="section gallery" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-head section-head-row">
          <div>
            <p className="eyebrow" data-reveal><span className="num">04</span> From the workshop</p>
            <h2 id="work-title" className="section-title" data-words><Words text="Prepped, masked, painted properly." /></h2>
          </div>
          <p className="section-aside" data-reveal>Real jobs from our booth. Every repair is prepared, masked and colour-matched before it leaves.</p>
        </div>
        <div className="shots">
          {SHOTS.map((s) => (
            <figure key={s.src} className={`shot shot-${s.cls}`} data-shot data-cursor="View">
              <div className="shot-frame"><img src={s.src} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" /></div>
              <figcaption>{s.alt}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
