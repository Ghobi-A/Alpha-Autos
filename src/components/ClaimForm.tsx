import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { BUSINESS, FORM_ENDPOINT } from "../lib/business";
import { ease } from "../lib/motion";

type Status = "idle" | "sending" | "sent" | "error";

const FIELDS = [
  { name: "full_name", label: "Full name", type: "text", autoComplete: "name", required: true, span: 2 },
  { name: "accident_date", label: "Accident date", type: "date", required: true },
  { name: "location", label: "Location of incident", type: "text", placeholder: "Road, town or postcode", required: true },
  { name: "car_reg", label: "Your car reg", type: "text", placeholder: "e.g. AB12 CDE", required: true, reg: true },
  { name: "third_party_reg", label: "Third party car reg", type: "text", placeholder: "If known", required: false, reg: true },
  { name: "phone", label: "Contact number", type: "tel", autoComplete: "tel", required: true },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", required: true },
] as const;

export default function ClaimForm() {
  const [status, setStatus] = useState<Status>("idle");
  const today = new Date().toISOString().slice(0, 10);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    if (data._honey) return; // bot trap
    setStatus("sending");
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `New accident claim: ${data.full_name} (${data.car_reg.toUpperCase()})`,
          _template: "table",
          _replyto: data.email,
          "Full name": data.full_name,
          "Accident date": data.accident_date,
          "Location of incident": data.location,
          "Car reg": data.car_reg.toUpperCase(),
          "Third party car reg": (data.third_party_reg || "Not given").toUpperCase(),
          "Contact number": data.phone,
          "Email address": data.email,
          "Anything else": data.notes || "",
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="claim" className="section claim" aria-labelledby="claim-title">
      <div className="wrap claim-grid">
        <div className="claim-intro">
          <p className="eyebrow" data-reveal><span className="num">06</span> Start a claim</p>
          <h2 id="claim-title" className="section-title" data-reveal>Tell us what happened.</h2>
          <p className="claim-lede" data-reveal>Seven quick details and we’ll get back to you as soon as possible. Prefer to talk? Call us.</p>
          <ul className="claim-phones" data-reveal>
            {BUSINESS.phones.map((p) => <li key={p.href}><span>{p.label}</span><a href={p.href}>{p.display}</a></li>)}
            <li><span>Email</span><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></li>
          </ul>
        </div>

        <div className="claim-card" data-reveal>
          <AnimatePresence mode="wait" initial={false}>
            {status === "sent" ? (
              <motion.div key="sent" className="claim-done" role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
                <svg viewBox="0 0 52 52" className="check" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
                <h3>Thanks, we’ve got it.</h3>
                <p>We’ll be in touch as soon as possible. If it’s urgent, call <a href={BUSINESS.phones[1].href}>{BUSINESS.phones[1].display}</a>.</p>
                <button type="button" className="btn btn-ghost" onClick={() => setStatus("idle")}>Send another</button>
              </motion.div>
            ) : (
              <motion.form key="form" className="claim-form" onSubmit={submit} noValidate={false} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }}>
                <div className="fields">
                  {FIELDS.map((f) => (
                    <label key={f.name} className={`field${"span" in f ? " span-2" : ""}`}>
                      <span className="field-label">{f.label}{!f.required && <em> optional</em>}</span>
                      <input
                        name={f.name} type={f.type} required={f.required}
                        placeholder={"placeholder" in f ? f.placeholder : undefined}
                        autoComplete={"autoComplete" in f ? f.autoComplete : "off"}
                        max={f.type === "date" ? today : undefined}
                        className={"reg" in f ? "is-reg" : undefined}
                        maxLength={"reg" in f ? 10 : undefined}
                        inputMode={f.type === "tel" ? "tel" : undefined}
                      />
                      <i className="field-line" aria-hidden="true" />
                    </label>
                  ))}
                  <label className="field span-2">
                    <span className="field-label">Anything else we should know<em> optional</em></span>
                    <textarea name="notes" rows={3} />
                    <i className="field-line" aria-hidden="true" />
                  </label>
                  <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="honey" aria-hidden="true" />
                </div>
                <p className="consent">By sending this you agree we can contact you about your claim. We only use your details to handle it.</p>
                <div className="form-foot">
                  <button className="btn btn-solid btn-wide" type="submit" disabled={status === "sending"}>
                    {status === "sending" ? "Sending…" : <>Send my claim <span className="arrow" aria-hidden="true">→</span></>}
                  </button>
                  {status === "error" && (
                    <p className="form-error" role="alert">That didn’t send. Please call <a href={BUSINESS.phones[0].href}>{BUSINESS.phones[0].display}</a> or email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>.</p>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
