/*
 * Claim / enquiry form logic, kept free of React so it can be unit-tested.
 *
 * Submission semantics: a claim counts as sent ONLY when the provider answers
 * with a JSON body that explicitly reports success. An HTTP 200 alone is not
 * enough: FormSubmit answers 200 with `success: "false"` when, for example, the
 * form has not been activated yet, and the customer must never be told their
 * claim arrived when it did not.
 */

export const ENQUIRY_TYPES = [
  { value: "accident-claim", label: "Accident claim" },
  { value: "accident-repair", label: "Accident repair or bodywork quote" },
  { value: "engineers-report", label: "Engineer’s report or inspection" },
  { value: "mot", label: "MOT" },
  { value: "mechanical", label: "Mechanical repair or diagnostics" },
  { value: "other", label: "Something else" },
] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number]["value"];

export const LIMITS = { name: 80, location: 120, reg: 10, phone: 20, email: 254, notes: 1000 } as const;

export type ClaimFields = {
  enquiry_type: string;
  full_name: string;
  phone: string;
  email: string;
  car_reg: string;
  accident_date: string;
  location: string;
  third_party_reg: string;
  notes: string;
};
export type FieldName = keyof ClaimFields;
export type FieldErrors = Partial<Record<FieldName, string>>;

export const EMPTY: ClaimFields = {
  enquiry_type: "accident-claim", full_name: "", phone: "", email: "", car_reg: "",
  accident_date: "", location: "", third_party_reg: "", notes: "",
};

export const isAccident = (type: string) => type === "accident-claim";

/** Strip control characters and angle brackets, collapse runs of spaces, trim, cap length. */
export function clean(value: unknown, max: number, multiline = false): string {
  let text = String(value ?? "").normalize("NFC");
  // eslint-disable-next-line no-control-regex
  text = text.replace(multiline ? /[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, " ");
  text = text.replace(/[<>]/g, "");
  text = multiline
    ? text.replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n").trim()
    : text.replace(/\s+/g, " ").trim();
  return text.slice(0, max);
}

export const normaliseReg = (reg: string) => clean(reg, 16).toUpperCase().replace(/[^A-Z0-9]/g, "");

/** UK registration, loosely: 2 to 8 letters and digits with at least one of each.
 *  This accepts current, prefix, suffix, dateless, cherished and Northern Ireland marks. */
export const isUkReg = (reg: string) => {
  const r = normaliseReg(reg);
  return r.length >= 2 && r.length <= 8 && /[A-Z]/.test(r) && /\d/.test(r);
};

/** Format "AB12CDE" as "AB12 CDE" for current-style plates; leave others as typed (upper case). */
export function formatReg(reg: string): string {
  const r = normaliseReg(reg);
  if (/^[A-Z]{2}\d{2}[A-Z]{3}$/.test(r)) return `${r.slice(0, 4)} ${r.slice(4)}`;
  return clean(reg, 16).toUpperCase();
}

/** UK numbers (01/02/03/07/08, or +44) and international numbers in + form. */
export function normalisePhone(phone: string): string {
  return clean(phone, 32).replace(/(?!^\+)[^\d]/g, "").replace(/^00/, "+");
}
export function isPhone(phone: string): boolean {
  const p = normalisePhone(phone);
  if (/^\+44/.test(p)) return /^\+44[1-9]\d{8,9}$/.test(p);
  if (/^\+/.test(p)) return /^\+[1-9]\d{7,14}$/.test(p);
  return /^0[1-9]\d{8,9}$/.test(p);
}

export const isEmail = (email: string) =>
  email.length <= LIMITS.email && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email);

/** Local calendar date as YYYY-MM-DD. */
export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Earliest accident date accepted (a sanity bound against typos such as 1024; not a legal time limit). */
export const earliestDate = (now: Date) => isoDate(new Date(now.getFullYear() - 10, now.getMonth(), now.getDate()));

/** Clean every field. */
export function normalise(raw: Partial<Record<FieldName, unknown>>): ClaimFields {
  const type = String(raw.enquiry_type ?? "");
  return {
    enquiry_type: ENQUIRY_TYPES.some((t) => t.value === type) ? type : "accident-claim",
    full_name: clean(raw.full_name, LIMITS.name),
    phone: clean(raw.phone, LIMITS.phone),
    email: clean(raw.email, LIMITS.email).toLowerCase(),
    car_reg: clean(raw.car_reg, LIMITS.reg + 4).toUpperCase(),
    accident_date: clean(raw.accident_date, 10),
    location: clean(raw.location, LIMITS.location),
    third_party_reg: clean(raw.third_party_reg, LIMITS.reg + 4).toUpperCase(),
    notes: clean(raw.notes, LIMITS.notes, true),
  };
}

/** Field-level validation. Messages say what to do, not just what is wrong. */
export function validate(data: ClaimFields, now = new Date()): FieldErrors {
  const errors: FieldErrors = {};
  const accident = isAccident(data.enquiry_type);

  if (data.full_name.length < 2) errors.full_name = "Enter your full name.";
  else if (!/\p{L}/u.test(data.full_name)) errors.full_name = "Enter your name using letters.";

  if (!data.phone) errors.phone = "Enter a phone number so we can call you back.";
  else if (!isPhone(data.phone)) errors.phone = "Enter a valid phone number, for example 07700 900123.";

  if (data.email && !isEmail(data.email)) errors.email = "Enter a valid email address, for example name@example.com, or leave it blank.";

  if (!data.car_reg) errors.car_reg = "Enter your vehicle registration.";
  else if (!isUkReg(data.car_reg)) errors.car_reg = "Enter a UK registration, for example AB12 CDE. For a foreign plate, call us.";

  if (accident) {
    if (data.third_party_reg && !isUkReg(data.third_party_reg)) errors.third_party_reg = "Check the other vehicle’s registration, or leave it blank.";

    if (!data.accident_date) errors.accident_date = "Enter the date of the accident.";
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.accident_date) || Number.isNaN(Date.parse(data.accident_date))) errors.accident_date = "Enter a real date.";
    else if (data.accident_date > isoDate(now)) errors.accident_date = "The accident date can’t be in the future.";
    else if (data.accident_date < earliestDate(now)) errors.accident_date = "Check the year of the accident.";

    if (data.location.length < 2) errors.location = "Enter where it happened: a road, town or postcode.";
  }
  if (data.notes.length > LIMITS.notes) errors.notes = `Keep this to ${LIMITS.notes} characters. We can take the rest on the phone.`;
  return errors;
}

/** Short reference the customer can quote on the phone, e.g. AA-261213-K7QD. */
export function makeReference(now = new Date(), random: () => number = cryptoRandom): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += alphabet[Math.floor(random() * alphabet.length)];
  const yymmdd = isoDate(now).slice(2).replace(/-/g, "");
  return `AA-${yymmdd}-${code}`;
}
function cryptoRandom(): number {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0] / 2 ** 32;
}

/** Stable, one-way fingerprint of what was sent (FNV-1a), to catch an accidental second send of
 *  the same claim. Stored in sessionStorage, so it holds no readable personal data. */
export function fingerprint(data: ClaimFields): string {
  const text = [data.enquiry_type, data.full_name.toLowerCase(), normalisePhone(data.phone), normaliseReg(data.car_reg), data.accident_date].join("|");
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 0x01000193); }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

const typeLabel = (type: string) => ENQUIRY_TYPES.find((t) => t.value === type)?.label ?? "Enquiry";

/** The JSON FormSubmit receives. Labels become the rows of the email. */
export function buildPayload(data: ClaimFields, reference: string, page: string): Record<string, string> {
  const accident = isAccident(data.enquiry_type);
  const reg = formatReg(data.car_reg);
  const payload: Record<string, string> = {
    _subject: `${typeLabel(data.enquiry_type)}: ${data.full_name} (${reg}) [${reference}]`,
    _template: "table",
    _captcha: "false",
    Reference: reference,
    "Enquiry type": typeLabel(data.enquiry_type),
    "Full name": data.full_name,
    "Contact number": data.phone,
    "Email address": data.email || "Not given",
    "Vehicle registration": reg,
  };
  if (data.email) payload._replyto = data.email;
  if (accident) {
    payload["Accident date"] = data.accident_date;
    payload["Location of incident"] = data.location;
    payload["Third party registration"] = data.third_party_reg ? formatReg(data.third_party_reg) : "Not given";
  }
  payload.Message = data.notes || "None";
  payload["Sent from"] = page;
  return payload;
}

export type SubmitFailure = "timeout" | "network" | "http" | "rejected" | "invalid-response";
export type SubmitResult = { ok: true } | { ok: false; reason: SubmitFailure; detail?: string };

/** POST the claim. Resolves (never throws) with whether the provider actually accepted it. */
export async function submitClaim(
  endpoint: string,
  payload: Record<string, string>,
  { timeoutMs = 15000, fetchImpl = globalThis.fetch }: { timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<SubmitResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "strict-origin-when-cross-origin",
    });
  } catch (error) {
    clearTimeout(timer);
    return controller.signal.aborted ? { ok: false, reason: "timeout" } : { ok: false, reason: "network", detail: String(error) };
  }
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    clearTimeout(timer);
    if (controller.signal.aborted) return { ok: false, reason: "timeout" };
    return { ok: false, reason: response.ok ? "invalid-response" : "http", detail: `HTTP ${response.status}` };
  }
  clearTimeout(timer);
  const message = typeof body === "object" && body && "message" in body ? String((body as { message: unknown }).message) : "";
  if (!response.ok) return { ok: false, reason: "http", detail: `HTTP ${response.status} ${message}`.trim() };
  const success = typeof body === "object" && body && "success" in body ? (body as { success: unknown }).success : undefined;
  if (success === true || success === "true") return { ok: true };
  if (success === false || success === "false") return { ok: false, reason: "rejected", detail: message };
  return { ok: false, reason: "invalid-response", detail: message };
}

/** A mailto: link holding the customer's details, offered when the form can't send. */
export function mailtoFallback(to: string, data: ClaimFields, reference: string): string {
  const payload = buildPayload(data, reference, "");
  const lines = Object.entries(payload)
    .filter(([key]) => !key.startsWith("_") && key !== "Sent from")
    .map(([key, value]) => `${key}: ${value}`);
  return `mailto:${to}?subject=${encodeURIComponent(payload._subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}
