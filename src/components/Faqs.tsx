import type { Faq } from "../content/faq";

/** Questions as native <details>: keyboard and screen-reader friendly with no JavaScript,
 *  and the answers are in the prerendered HTML for search and answer engines. */
export default function Faqs({ faqs, title = "Common questions", id = "faq" }: { faqs: Faq[]; title?: string; id?: string }) {
  return (
    <section id={id} className="section faqs" aria-labelledby={`${id}-title`}>
      <div className="wrap faq-grid">
        <div>
          <p className="eyebrow" data-reveal>Questions</p>
          <h2 id={`${id}-title`} className="section-title" data-reveal>{title}</h2>
        </div>
        <div className="faq-list">
          {faqs.map((f) => (
            <details key={f.q} className="faq" data-reveal>
              <summary><h3>{f.q}</h3><span className="faq-icon" aria-hidden="true" /></summary>
              <div className="faq-body">{f.a.map((p) => <p key={p}>{p}</p>)}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
