const TEXT = "Over 20 years of trusted service in North London. We deal with the insurers, the assessors and the paperwork, so the only thing you have to do is tell us what happened.";

/** Scroll-scrubbed statement: each word inks in as it passes through the viewport. */
export default function Statement() {
  return (
    <section className="statement" aria-label="About Alphas Auto">
      <div className="wrap">
        <p className="statement-text" data-scrub aria-label={TEXT}>
          {TEXT.split(" ").map((w, i) => (
            <span key={i} className={`sw${/insurers,|assessors|paperwork,/.test(w) ? " hl" : ""}`} aria-hidden="true">{w} </span>
          ))}
        </p>
      </div>
    </section>
  );
}
