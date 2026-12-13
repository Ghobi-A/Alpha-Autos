/*
 * Business facts in one place, so every page, the structured data and the
 * crawler files (llms.txt, sitemap) never disagree.
 *
 * Anything marked `verified: false` or left `null` is waiting for the business
 * owner to confirm it. The build prints these as warnings (scripts/prerender.mjs)
 * and docs/OWNER-DECISIONS.md lists them. Do not fill a `null` with a guess.
 */
const env = (import.meta.env ?? {}) as Record<string, string | undefined>;

type Fact = { text: string; verified: boolean };
type Address = { label: string; lines: [string, string]; street: string; locality: string; postcode: string; map: string };

export const BUSINESS = {
  name: "Alphas Auto Ltd",
  email: "Alphasauto1@gmail.com",
  phones: [
    { label: "Office", display: "020 3051 7633", href: "tel:+442030517633", e164: "+442030517633" },
    { label: "Mobile", display: "0773 994 3783", href: "tel:+447739943783", e164: "+447739943783" },
  ],
  trading: {
    label: "Trading address", lines: ["1 Lansdowne Road", "London N17 0LL"],
    street: "1 Lansdowne Road", locality: "London", postcode: "N17 0LL",
    map: "https://www.google.com/maps/search/?api=1&query=1+Lansdowne+Road+London+N17+0LL",
  } as Address,
  storage: {
    label: "Storage facility", lines: ["345 White Hart Lane", "London N17 7JP"],
    street: "345 White Hart Lane", locality: "London", postcode: "N17 7JP",
    map: "https://www.google.com/maps/search/?api=1&query=345+White+Hart+Lane+London+N17+7JP",
  } as Address,
  area: "Tottenham, North London",

  /** Companies House number and registered office. UK company websites must show these
   *  (Companies (Trading Disclosures) Regulations 2008). OWNER TO PROVIDE. */
  companyNumber: (env.VITE_COMPANY_NUMBER || null) as string | null,
  registeredOffice: (env.VITE_REGISTERED_OFFICE || null) as string | null,

  /** Google Business Profile and social links. Only add URLs the owner has confirmed. */
  googleProfileUrl: null as string | null,
  social: [] as { label: string; url: string }[],
  /** Opening hours are not published anywhere on the site until confirmed. */
  openingHours: null as string | null,

  /** Shown on the page. Must match the live Google Business Profile; re-check before launch. */
  rating: { score: "5.0", count: 10, quote: "Work was carried out to a very good standard.", verified: false },

  /** Marketing statements carried over from the original site; each needs owner confirmation. */
  claims: {
    years: { text: "Over 20 years of trusted service", verified: false } as Fact,
    coverage: { text: "Serving customers across the UK", verified: false } as Fact,
    recovery: { text: "24/7 recovery", verified: false } as Fact,
    insuranceApproved: { text: "Insurance-approved report format", verified: false } as Fact,
  },
};

/** FormSubmit form ID: the inbox address, or the random alias FormSubmit issues after activation
 *  (recommended, so the address is not in the page source). Override with VITE_FORMSUBMIT_ID. */
const FORM_ID = env.VITE_FORMSUBMIT_ID || BUSINESS.email;
/** JavaScript submissions (AJAX, JSON response). */
export const FORM_ENDPOINT = env.VITE_FORM_ENDPOINT || `https://formsubmit.co/ajax/${FORM_ID}`;
/** No-JavaScript fallback: a normal HTML POST, FormSubmit then redirects to /thanks/. */
export const FORM_ACTION = env.VITE_FORM_ACTION || `https://formsubmit.co/${FORM_ID}`;

export type ServiceId = "claims" | "bodywork" | "mechanical" | "mot" | "diagnostics" | "recovery" | "reports";

export const SERVICES: { id: ServiceId; title: string; text: string; page: string }[] = [
  { id: "claims", title: "Accident claim management", page: "accident-claims/", text: "We take the claim from first call to keys back: insurer liaison, assessment, repair and a replacement vehicle while yours is off the road." },
  { id: "bodywork", title: "Bodywork & paint", page: "accident-repairs/", text: "Panel repair, dent removal and full respray in a dedicated booth, colour-matched and finished to a factory standard." },
  { id: "mechanical", title: "Mechanical repairs", page: "mechanical-repairs/", text: "Brakes, suspension, clutches, servicing and post-accident mechanical work, on all makes." },
  { id: "mot", title: "MOT", page: "mot/", text: "MOT testing with any fixes carried out in-house, so you are not passed between garages." },
  { id: "diagnostics", title: "Vehicle diagnostics", page: "mechanical-repairs/#diagnostics", text: "Fault codes read and traced to the cause, with a clear quote before any work starts." },
  { id: "recovery", title: "Recovery & replacement cars", page: "accident-claims/#recovery", text: "Vehicle recovery and replacement vehicles arranged as part of your claim." },
];

/** Every statement that still needs the owner's sign-off, for build warnings and docs. */
export function pendingConfirmations(): string[] {
  const out: string[] = [];
  if (!BUSINESS.companyNumber) out.push("Companies House number (legally required on the website)");
  if (!BUSINESS.registeredOffice) out.push("Registered office address (legally required on the website)");
  if (!BUSINESS.rating.verified) out.push(`Google rating ${BUSINESS.rating.score} from ${BUSINESS.rating.count} reviews, and the quoted review`);
  for (const fact of Object.values(BUSINESS.claims)) if (!fact.verified) out.push(`Claim: "${fact.text}"`);
  if (!BUSINESS.googleProfileUrl) out.push("Google Business Profile URL");
  return out;
}
