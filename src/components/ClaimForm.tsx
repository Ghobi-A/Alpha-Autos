/*
 * Claim and enquiry form.
 *
 * With JavaScript: validated here, posted as JSON to the email service, and only shown
 * as sent when the email service's response body confirms it (see lib/claim.ts).
 * Without JavaScript: a normal HTML POST to the email service, which shows its own
 * spam check and then redirects to /thanks/. Customer data never ends up in a URL.
 */
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { BUSINESS, FORM_ACTION, FORM_ENDPOINT } from "../lib/business";
import {
  EMPTY, ENQUIRY_TYPES, LIMITS, buildPayload, earliestDate, fingerprint, isAccident, isoDate,
  mailtoFallback, makeReference, normalise, submitClaim, validate,
  type ClaimFields, type EnquiryType, type FieldErrors, type FieldName, type SubmitFailure,
} from "../lib/claim";
import { useHydrated } from "../lib/motion";
import { useLinks } from "../lib/routes";
import { absolute } from "../lib/site";
import { reportPaymentUrl } from "../lib/reportPayment";

type Status = "idle" | "sending" | "sent" | "error" | "duplicate";
const LAST_KEY = "alphas-last-claim";
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000;
/** Real people take longer than this to fill the form; scripted submissions usually don't. */
const MIN_FILL_MS = 2500;

const LABELS: Record<FieldName, string> = {
  enquiry_type: "What do you need?",
  full_name: "Full name",
  phone: "Contact number",
  email: "Email address",
  car_reg: "Your vehicle registration",
  accident_date: "Accident date",
  location: "Where it happened",
  third_party_reg: "Other vehicle’s registration",
  notes: "Anything else we should know",
};

const ORDER: FieldName[] = ["enquiry_type", "full_name", "phone", "email", "car_reg", "accident_date", "location", "third_party_reg", "notes"];

const FAILURE_TEXT: Record<SubmitFailure, string> = {
  timeout: "This took too long and we can’t be sure your details arrived.",
  network: "We couldn’t connect to send your details. Check your connection.",
  http: "Our form service didn’t accept your details just now.",
  rejected: "Our form service didn’t accept your details just now.",
  "invalid-response": "We couldn’t confirm that your details arrived.",
};

function readLast(): { fp: string; ref: string; at: number } | null {
  try { return JSON.parse(sessionStorage.getItem(LAST_KEY) || "null"); } catch { return null; }
}

export default function ClaimForm({ defaultType = "accident-claim", title = "Tell us what happened.", lede }:
  { defaultType?: EnquiryType; title?: string; lede?: string }) {
  const { page } = useLinks();
  const hydrated = useHydrated();
  const uid = useId();
  const [values, setValues] = useState<ClaimFields>({ ...EMPTY, enquiry_type: defaultType });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState<SubmitFailure | null>(null);
  const [reference, setReference] = useState("");
  const sending = useRef(false);
  const startedAt = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const id = (name: string) => `${uid}-${name}`;
  const accident = isAccident(values.enquiry_type);
  const paymentUrl = values.enquiry_type === "engineers-report" ? reportPaymentUrl(reference) : null;

  // Date limits depend on the visitor's clock, so they are set after hydration (never prerendered).
  const today = hydrated ? isoDate(new Date()) : null;
  useEffect(() => { startedAt.current = Date.now(); }, []);

  // "Book an inspection" style links elsewhere on the page preselect the enquiry type.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest?.<HTMLElement>("[data-enquiry]");
      const type = link?.dataset.enquiry;
      if (type && ENQUIRY_TYPES.some((t) => t.value === type)) setValues((v) => ({ ...v, enquiry_type: type }));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => { if (status === "sent") doneRef.current?.focus(); }, [status]);

  const visibleErrors = (all: FieldErrors) =>
    Object.fromEntries(Object.entries(all).filter(([name]) => submitted || touched[name as FieldName])) as FieldErrors;

  function onChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name as FieldName] || submitted) setErrors(validate(normalise(next)));
    if (status === "error" || status === "duplicate") setStatus("idle");
  }

  function onBlur(event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const name = event.target.name as FieldName;
    if (!event.target.value && !submitted) return; // don't nag about a field just tabbed through
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors(validate(normalise(values)));
  }

  async function send(force = false) {
    if (sending.current) return; // a second click while sending does nothing
    const form = formRef.current;
    if (!form) return;
    // Hidden spam trap. Never pretend this succeeded: if a person's browser autofilled it, they
    // must be told plainly that nothing was sent (bots don't read the message either way).
    if ((form.elements.namedItem("_honey") as HTMLInputElement | null)?.value) {
      setFailure("rejected");
      setStatus("error");
      return;
    }
    const data = normalise(values);
    const found = validate(data);
    setSubmitted(true);
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus("idle");
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    const fp = fingerprint(data);
    const last = readLast();
    if (!force && last && last.fp === fp && Date.now() - last.at < DUPLICATE_WINDOW_MS) {
      setReference(last.ref);
      setStatus("duplicate");
      return;
    }

    sending.current = true;
    const ref = makeReference();
    setReference(ref);
    setStatus("sending");
    setFailure(null);
    // Time trap: scripted submissions arrive within moments of the page loading. A person who
    // autofills that fast just waits a little longer on "Sending…"; nothing is rejected.
    const wait = MIN_FILL_MS - (Date.now() - startedAt.current);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    const result = await submitClaim(FORM_ENDPOINT, buildPayload(data, ref, window.location.href));
    sending.current = false;
    if (result.ok) {
      try { sessionStorage.setItem(LAST_KEY, JSON.stringify({ fp, ref, at: Date.now() })); } catch { /* private mode */ }
      setStatus("sent");
      return;
    }
    // Keep everything the customer typed; tell them plainly it did not go.
    console.warn("Claim form not sent:", result.reason, result.detail ?? "");
    setFailure(result.reason);
    setStatus("error");
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send();
  }

  function reset() {
    setValues({ ...EMPTY, enquiry_type: values.enquiry_type });
    setErrors({}); setTouched({}); setSubmitted(false); setStatus("idle"); setReference("");
    startedAt.current = Date.now();
  }

  const shown = visibleErrors(errors);
  const summary = submitted ? ORDER.filter((name) => errors[name]) : [];
  const office = BUSINESS.phones[0];
  const mobile = BUSINESS.phones[1];

  const field = (name: FieldName, props: React.InputHTMLAttributes<HTMLInputElement> & { hint?: string; optional?: boolean; span?: boolean }) => {
    const { hint, optional, span, ...input } = props;
    const error = shown[name];
    const describedBy = [hint && id(`${name}-hint`), error && id(`${name}-error`)].filter(Boolean).join(" ") || undefined;
    return (
      <div className={`field${span ? " span-2" : ""}${error ? " has-error" : ""}`}>
        <label className="field-label" htmlFor={id(name)}>{LABELS[name]}{optional && <em> (optional)</em>}</label>
        {hint && <p className="field-hint" id={id(`${name}-hint`)}>{hint}</p>}
        <input
          id={id(name)} name={name} value={values[name]} onChange={onChange} onBlur={onBlur}
          aria-invalid={error ? true : undefined} aria-describedby={describedBy}
          {...input}
        />
        <i className="field-line" aria-hidden="true" />
        {error && <p className="field-error" id={id(`${name}-error`)}><span className="sr-only">Error: </span>{error}</p>}
      </div>
    );
  };

  return (
    <section id="claim" className="section claim" aria-labelledby="claim-title">
      <div className="wrap claim-grid">
        <div className="claim-intro">
          <p className="eyebrow" data-reveal>Start a claim or enquiry</p>
          <h2 id="claim-title" className="section-title" data-reveal>{title}</h2>
          <p className="claim-lede" data-reveal>{lede ?? "A few quick details and we’ll call you back as soon as we can. Prefer to talk? Call us now."}</p>
          <ul className="claim-phones" data-reveal>
            {BUSINESS.phones.map((p) => <li key={p.href}><span>{p.label}</span><a href={p.href}>{p.display}</a></li>)}
            <li><span>Email</span><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></li>
          </ul>
        </div>

        <div className="claim-card" data-reveal>
          <div className="sr-only" role="status" aria-live="polite">
            {status === "sending" ? "Sending your details…" : ""}
          </div>

          {status === "sent" ? (
            <div className="claim-done">
              <svg viewBox="0 0 52 52" className="check" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
              <h3 ref={doneRef} tabIndex={-1}>Thank you, your details have been sent.</h3>
              {reference && <p className="claim-ref">Your reference: <strong>{reference}</strong></p>}
              {paymentUrl ? (
                <>
                  <p>Your report enquiry has been sent, but payment has not been confirmed. Email your vehicle photographs to <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> with your registration and enquiry reference.</p>
                  <p>Pay £120 via Stripe’s secure checkout. If you have already paid, please do not pay again.</p>
                  <div className="form-foot">
                    <a className="btn btn-solid" href={paymentUrl}>Pay £120 <span className="arrow" aria-hidden="true">→</span></a>
                    <button type="button" className="btn btn-ghost" onClick={reset}>Send another enquiry</button>
                  </div>
                </>
              ) : (
                <>
                  <p>We’ll call you back as soon as we can. If it’s urgent, call <a href={office.href}>{office.display}</a> or <a href={mobile.href}>{mobile.display}</a>{reference ? " and quote your reference" : ""}.</p>
                  <button type="button" className="btn btn-ghost" onClick={reset}>Send another enquiry</button>
                </>
              )}
            </div>
          ) : (
            <form
              ref={formRef} className="claim-form" onSubmit={onSubmit} noValidate={hydrated}
              action={FORM_ACTION} method="POST" acceptCharset="UTF-8" aria-describedby={id("privacy")}
            >
              {/* Used only by the no-JavaScript fallback; the JavaScript path sends its own subject. */}
              <input type="hidden" name="_next" value={absolute("thanks/")} />
              <input type="hidden" name="_subject" value="New enquiry from the Alphas Auto website" />
              <input type="hidden" name="_template" value="table" />

              {summary.length > 0 && (
                <div ref={summaryRef} className="error-summary" tabIndex={-1} role="alert" aria-labelledby={id("summary-title")}>
                  <h3 id={id("summary-title")}>Please check {summary.length === 1 ? "this detail" : `these ${summary.length} details`}</h3>
                  <ul>{summary.map((name) => <li key={name}><a href={`#${id(name)}`} onClick={(e) => { e.preventDefault(); document.getElementById(id(name))?.focus(); }}>{errors[name]}</a></li>)}</ul>
                </div>
              )}

              <div className="fields">
                <div className="field span-2">
                  <label className="field-label" htmlFor={id("enquiry_type")}>{LABELS.enquiry_type}</label>
                  <select id={id("enquiry_type")} name="enquiry_type" value={values.enquiry_type} onChange={onChange}>
                    {ENQUIRY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                  <i className="field-line" aria-hidden="true" />
                </div>
                {field("full_name", { type: "text", autoComplete: "name", required: true, maxLength: LIMITS.name, span: true, enterKeyHint: "next" })}
                {field("phone", { type: "tel", autoComplete: "tel", inputMode: "tel", required: true, maxLength: LIMITS.phone, enterKeyHint: "next" })}
                {field("email", { type: "email", autoComplete: "email", inputMode: "email", maxLength: LIMITS.email, optional: true, spellCheck: false, enterKeyHint: "next" })}
                {field("car_reg", { type: "text", autoComplete: "off", autoCapitalize: "characters", spellCheck: false, required: true, maxLength: LIMITS.reg, placeholder: "e.g. AB12 CDE", className: "is-reg", span: true })}

                {/* Accident details: shown for accident claims (always shown without JavaScript). */}
                <fieldset className="accident-fields span-2" hidden={hydrated && !accident} disabled={hydrated && !accident}>
                  <legend className="sr-only">About the accident</legend>
                  {field("third_party_reg", { type: "text", autoComplete: "off", autoCapitalize: "characters", spellCheck: false, maxLength: LIMITS.reg, optional: true, placeholder: "If you have it", className: "is-reg" })}
                  {field("accident_date", { type: "date", max: today ?? undefined, min: today ? earliestDate(new Date()) : undefined })}
                  {field("location", { type: "text", autoComplete: "off", maxLength: LIMITS.location, placeholder: "Road, town or postcode", span: true })}
                </fieldset>

                <div className={`field span-2${shown.notes ? " has-error" : ""}`}>
                  <label className="field-label" htmlFor={id("notes")}>{LABELS.notes}<em> (optional)</em></label>
                  <p className="field-hint" id={id("notes-hint")}>What happened, what you need, a good time to call. Please don’t include medical or injury details here: we’ll talk those through by phone if needed.</p>
                  <textarea id={id("notes")} name="notes" rows={3} maxLength={LIMITS.notes} value={values.notes} onChange={onChange} onBlur={onBlur}
                    aria-describedby={[id("notes-hint"), id("notes-count"), shown.notes && id("notes-error")].filter(Boolean).join(" ")} aria-invalid={shown.notes ? true : undefined} />
                  <i className="field-line" aria-hidden="true" />
                  <p className="field-count" id={id("notes-count")}>{values.notes.length} of {LIMITS.notes} characters</p>
                  {shown.notes && <p className="field-error" id={id("notes-error")}><span className="sr-only">Error: </span>{shown.notes}</p>}
                </div>
                <div className="honey" aria-hidden="true">
                  <label htmlFor={id("honey")}>Leave this empty</label>
                  <input id={id("honey")} type="text" name="_honey" tabIndex={-1} autoComplete="off" />
                </div>
              </div>

              <p className="consent" id={id("privacy")}>
                We use these details only to deal with your enquiry or claim. Your message is sent by email through Resend, a third-party email delivery service. Read our <a href={page("privacy/")}>privacy notice</a>.
              </p>

              {status === "duplicate" && (
                <div className="form-notice" role="alert">
                  <p>You already sent these details a few minutes ago{reference ? ` (reference ${reference})` : ""}. There’s no need to send them again: we’ll be in touch.</p>
                  {paymentUrl && <p>If you have not yet paid, <a href={paymentUrl}>continue to the £120 Stripe checkout</a>. If you already paid, please do not pay again.</p>}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => void send(true)}>Send them again anyway</button>
                </div>
              )}

              {status === "error" && failure && (
                <div className="form-error" role="alert">
                  <p><strong>Your details have not been sent.</strong> {FAILURE_TEXT[failure]} Everything you typed is still here.</p>
                  <p>Please try again, call <a href={office.href}>{office.display}</a>, or <a href={mailtoFallback(BUSINESS.email, normalise(values), reference || "website")}>email these details to us</a>.</p>
                </div>
              )}

              <div className="form-foot">
                <button className="btn btn-solid btn-wide" type="submit" aria-disabled={status === "sending" || undefined} data-state={status}>
                  {status === "sending" ? <>Sending<span className="dots" aria-hidden="true" /></> : status === "error" ? <>Try again <span className="arrow" aria-hidden="true">→</span></> : <>Send my details <span className="arrow" aria-hidden="true">→</span></>}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
