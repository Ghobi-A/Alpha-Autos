const ROWS = [
  ["Accident claims", "Bodywork", "Respray", "Mechanical", "MOT", "Diagnostics"],
  ["Insurer liaison", "Recovery", "Replacement cars", "Audatex reports", "Repair estimates", "Inspections"],
];

/** Two decorative rows. They move only as the page scrolls (Choreography), never on their own,
 *  so there is no auto-playing motion to pause (WCAG 2.2.2). Hidden from assistive tech: the
 *  same services are listed in full in the Services section. */
export default function Marquee() {
  return (
    <div className="marquee-clip">
      <div className="marquee" aria-hidden="true">
        {ROWS.map((row, r) => (
          <div key={r} className={`marquee-row${r % 2 ? " is-outline" : ""}`}>
            <div className="marquee-track">
              {[0, 1].map((copy) => row.map((item) => (
                <span key={`${copy}-${item}`} className="marquee-item">{item}<i className="marquee-sep" /></span>
              )))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
