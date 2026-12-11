import Words from "./Words";

const WHY = ["Fast, detailed reports", "Trusted by garages and body shops", "Accurate repair estimates", "Insurance-approved format"];
const FOR = ["Body workshops & garages", "Private clients and individual drivers", "Insurance & accident claim cases", "On-site inspections: we come to you"];

export default function Reports() {
  return (
    <section id="reports" className="section reports" aria-labelledby="reports-title">
      <div className="wrap">
        <div className="reports-band" data-reveal>
          <div className="reports-head">
            <p className="eyebrow eyebrow-light"><span className="num">03</span> Vehicle assessor</p>
            <h2 id="reports-title" className="section-title" data-words><Words text="Engineer’s reports on the Audatex platform." /></h2>
            <p className="reports-lede">Accurate damage inspections and insurance-ready repair estimates, built on the industry-standard Audatex system. Accident claims, damage inspection and repair estimates.</p>
            <a className="btn btn-light" href="#claim">Book an inspection <span className="arrow" aria-hidden="true">→</span></a>
          </div>
          <div className="reports-lists">
            <div>
              <h3 className="list-title">Why choose us</h3>
              <ul>{WHY.map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
            <div>
              <h3 className="list-title">We provide reports for</h3>
              <ul>{FOR.map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
          </div>
          <svg className="reports-lines" viewBox="0 0 600 200" aria-hidden="true" preserveAspectRatio="none">
            <path d="M0 160 C 150 160, 220 40, 380 40 S 560 120, 600 110" />
            <path d="M0 180 C 170 180, 240 70, 390 70 S 560 140, 600 135" />
          </svg>
        </div>
      </div>
    </section>
  );
}
