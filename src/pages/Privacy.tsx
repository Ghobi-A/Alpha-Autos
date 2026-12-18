/*
 * Privacy notice for the website's enquiry form.
 *
 * Written from how the site actually works (Resend -> Gmail inbox, no cookies,
 * no analytics). Items the business must confirm before launch are listed in
 * docs/OWNER-DECISIONS.md; nothing here invents a retention period, a company
 * number, a registration or a safeguard. Have it reviewed before relying on it.
 */
import { BUSINESS } from "../lib/business";
import { useLinks } from "../lib/routes";
import { reportPaymentUrl } from "../lib/reportPayment";

export const PRIVACY_UPDATED = "13 December 2026";

export default function Privacy() {
  const { page } = useLinks();
  const office = BUSINESS.phones[0];
  return (
    <article className="section legal-page" aria-labelledby="page-title">
      <div className="wrap narrow">
        <nav className="crumbs" aria-label="Breadcrumb"><ol><li><a href={page("")}>Home</a></li><li aria-current="page">Privacy notice</li></ol></nav>
        <h1 id="page-title" className="page-title">Privacy notice</h1>
        <p className="page-lede">How we use the information you send us through this website.</p>
        <p className="muted">Last updated {reportPaymentUrl() ? "18 December 2026" : PRIVACY_UPDATED}</p>

        <h2>Who we are</h2>
        <p>
          {BUSINESS.name} (“we”, “us”) is responsible for the personal information you send through this website. We trade from {BUSINESS.trading.lines.join(", ")}.
          {BUSINESS.companyNumber && <> Company number {BUSINESS.companyNumber}.</>}
          {BUSINESS.registeredOffice && <> Registered office: {BUSINESS.registeredOffice}.</>}
        </p>
        <p>To ask about your information, email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>, call <a href={office.href}>{office.display}</a> or write to us at the address above.</p>

        <h2>What we collect</h2>
        <p>When you use the claim and enquiry form we collect:</p>
        <ul>
          <li>your name and phone number, and your email address if you give it;</li>
          <li>your vehicle registration and the type of help you need;</li>
          <li>for accident claims, the date and place of the accident and, if you have it, the other vehicle’s registration;</li>
          <li>anything you choose to write in the message box.</li>
        </ul>
        <p>Please don’t send medical or injury details, or other sensitive information, through the form. If anyone was hurt, call us and we’ll talk it through.</p>
        <p>If you call or email us, we receive your phone number or email address and what you tell us.</p>

        <h2>Why we use it, and our lawful basis</h2>
        <ul>
          <li><strong>To reply to you and provide what you asked for</strong> (a claim, repair, MOT, inspection or quote). This is necessary to take steps at your request before a contract, and to perform it (UK GDPR Article 6(1)(b)).</li>
          <li><strong>To manage an accident claim</strong>, including dealing with insurers, assessors and the other parties involved, and using the other vehicle’s registration you give us. This is in our and your legitimate interests in resolving the claim (Article 6(1)(f)).</li>
          <li><strong>To keep records we are required to keep by law</strong>, such as accounting records (Article 6(1)(c)).</li>
        </ul>
        <p>We don’t use your details for marketing, and we don’t sell them.</p>

        <h2>Who handles it for us</h2>
        <ul>
          <li><strong>Resend</strong> (resend.com), the email delivery service that processes your enquiry and forwards it to us by email.</li>
          <li><strong>Google</strong>, which provides our email inbox (Gmail).</li>
          <li>Where it’s needed to deal with your claim or repair: the insurers and assessors involved, and any recovery or replacement vehicle provider we use for your claim.</li>
        </ul>
        {reportPaymentUrl() && <p>When you pay for an engineer’s report, Stripe processes your payment and collects the information necessary to complete it, including your vehicle registration and any enquiry reference supplied. We use payment information to match your payment to your report request; this website does not collect card details. See <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">Stripe’s privacy policy</a>.</p>}
        <p>These services may store or process information outside the UK. If you’d like details of the safeguards that apply, contact us.</p>

        <h2>How long we keep it</h2>
        <p>We keep enquiry details only for as long as we need them to deal with your enquiry or claim, and then for as long as the law requires us to keep business records or as we need to deal with any dispute.</p>

        <h2>Your rights</h2>
        <p>You have the right to ask for a copy of your information, to have it corrected or deleted, to restrict or object to how we use it, and to have it transferred. To use any of these rights, contact us using the details above.</p>
        <p>If you’re unhappy with how we’ve handled your information, please tell us. You can also complain to the Information Commissioner’s Office at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">ico.org.uk<span className="sr-only"> (opens in a new tab)</span></a> or on 0303 123 1113.</p>

        <h2>Cookies and tracking</h2>
        <p>This website doesn’t use cookies, analytics or advertising trackers. Its fonts are served from this site. It stores two small items in your own browser: your animation preference, if you change it, and, for the rest of your visit, a reference and a coded fingerprint of your last enquiry so the same details aren’t sent twice by accident. Neither leaves your device.</p>
        <p>Links to Google Maps open Google’s website, which has its own privacy policy.</p>

        <h2>Changes</h2>
        <p>We’ll update this notice if the way we use your information changes. The date at the top shows when it last changed.</p>
      </div>
    </article>
  );
}
