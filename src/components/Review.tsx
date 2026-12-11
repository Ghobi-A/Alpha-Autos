import { BUSINESS } from "../lib/business";

export default function Review() {
  return (
    <section className="section review" aria-labelledby="review-title">
      <div className="wrap review-grid">
        <div className="review-score" data-reveal>
          <p className="google" aria-label="Google"><span>G</span><span>o</span><span>o</span><span>g</span><span>l</span><span>e</span> <em>reviews</em></p>
          <p className="score"><span data-count="5.0" data-decimals="1">{BUSINESS.rating.score}</span><span className="score-stars" aria-hidden="true">★★★★★</span></p>
          <p id="review-title" className="score-note">Rated {BUSINESS.rating.score} out of 5 from {BUSINESS.rating.count} Google reviews</p>
        </div>
        <blockquote className="review-quote" data-words>
          <p>“{BUSINESS.rating.quote}”</p>
          <footer>Google review</footer>
        </blockquote>
        <dl className="stats">
          <div data-reveal><dt>Years of service</dt><dd><span data-count="20">20</span>+</dd></div>
          <div data-reveal><dt>Coverage</dt><dd>UK</dd></div>
          <div data-reveal><dt>Recovery</dt><dd>24/7</dd></div>
        </dl>
      </div>
    </section>
  );
}
