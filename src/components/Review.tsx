import { BUSINESS } from "../lib/business";

/** Google rating and one quoted review. The figures live in lib/business.ts and must match the
 *  live Google Business Profile: they are shown as text only (no review markup in structured
 *  data, which Google treats as self-serving for a business's own site). */
export default function Review() {
  const { rating, googleProfileUrl } = BUSINESS;
  return (
    <section id="after-work" className="section review" aria-labelledby="review-title" tabIndex={-1}>
      <div className="wrap review-grid">
        <div className="review-score" data-reveal>
          <h2 id="review-title" className="eyebrow">What customers say</h2>
          <p className="score"><span>{rating.score}</span><span className="score-stars" aria-hidden="true">★★★★★</span></p>
          <p className="score-note">
            Rated {rating.score} out of 5 from {rating.count} Google reviews
            {googleProfileUrl && <> · <a className="link-arrow" href={googleProfileUrl} target="_blank" rel="noopener noreferrer">Read them on Google<span className="sr-only"> (opens in a new tab)</span></a></>}
          </p>
        </div>
        <blockquote className="review-quote" data-words>
          <p>“{rating.quote}”</p>
          <footer>A Google review</footer>
        </blockquote>
        <dl className="stats">
          <div data-reveal><dt>Experience</dt><dd>20+ <small>years</small></dd></div>
          <div data-reveal><dt>Coverage</dt><dd>UK<small>-wide</small></dd></div>
          <div data-reveal><dt>Recovery</dt><dd>24/7</dd></div>
        </dl>
      </div>
    </section>
  );
}
