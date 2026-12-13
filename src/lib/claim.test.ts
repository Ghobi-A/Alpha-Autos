import { describe, expect, it, vi } from "vitest";
import {
  EMPTY, LIMITS, buildPayload, clean, earliestDate, fingerprint, formatReg, isEmail, isPhone, isUkReg,
  mailtoFallback, makeReference, normalise, submitClaim, validate, type ClaimFields,
} from "./claim";

const NOW = new Date(2026, 11, 13, 12, 0, 0);
const valid: ClaimFields = {
  ...EMPTY, enquiry_type: "accident-claim", full_name: "Sam Taylor", phone: "07700 900123", email: "",
  car_reg: "ab12 cde", accident_date: "2026-12-10", location: "High Road, N17",
};
const json = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

describe("clean", () => {
  it("strips control characters and angle brackets, collapses spaces and caps length", () => {
    expect(clean("  Sam\u0000 <script>Taylor  ", 80)).toBe("Sam scriptTaylor");
    expect(clean("x".repeat(200), 80)).toHaveLength(80);
    expect(clean(undefined, 10)).toBe("");
  });
  it("keeps single line breaks in multi-line text but limits blank runs", () => {
    expect(clean("one\n\n\n\ntwo\tthree", 100, true)).toBe("one\n\ntwo three");
  });
});

describe("registrations", () => {
  it.each(["AB12 CDE", "ab12cde", "A123 BCD", "ABC 123D", "1 ABC", "AIZ 1234", "LB07 SEO"])("accepts %s", (reg) => expect(isUkReg(reg)).toBe(true));
  it.each(["", "ABCDEFG", "1234567", "AB12 CDEFG", "!!"])("rejects %s", (reg) => expect(isUkReg(reg)).toBe(false));
  it("formats current-style plates with a space", () => {
    expect(formatReg("ab12cde")).toBe("AB12 CDE");
    expect(formatReg("a123 bcd")).toBe("A123 BCD");
  });
});

describe("phone and email", () => {
  it.each(["07700 900123", "020 3051 7633", "+44 7700 900123", "0044 20 3051 7633", "+33 1 23 45 67 89"])("accepts %s", (p) => expect(isPhone(p)).toBe(true));
  it.each(["123", "07700", "+44 07700 900123", "phone me", "00000000000"])("rejects %s", (p) => expect(isPhone(p)).toBe(false));
  it("validates email addresses", () => {
    expect(isEmail("name@example.co.uk")).toBe(true);
    expect(isEmail("name@example")).toBe(false);
    expect(isEmail("name example@x.com")).toBe(false);
  });
});

describe("validate", () => {
  it("accepts a complete accident claim", () => {
    expect(validate(normalise(valid), NOW)).toEqual({});
  });
  it("requires name, phone and registration for every enquiry", () => {
    const errors = validate(normalise({ ...EMPTY, enquiry_type: "mot" }), NOW);
    expect(Object.keys(errors).sort()).toEqual(["car_reg", "full_name", "phone"]);
  });
  it("only asks for accident details on accident claims", () => {
    const mot = normalise({ ...valid, enquiry_type: "mot", accident_date: "", location: "", third_party_reg: "!!" });
    expect(validate(mot, NOW)).toEqual({});
    const claim = normalise({ ...valid, accident_date: "", location: "" });
    expect(Object.keys(validate(claim, NOW)).sort()).toEqual(["accident_date", "location"]);
  });
  it("rejects future dates and implausibly old ones", () => {
    expect(validate(normalise({ ...valid, accident_date: "2026-12-14" }), NOW).accident_date).toMatch(/future/);
    expect(validate(normalise({ ...valid, accident_date: "1026-01-01" }), NOW).accident_date).toMatch(/year/);
    expect(validate(normalise({ ...valid, accident_date: earliestDate(NOW) }), NOW).accident_date).toBeUndefined();
  });
  it("allows notes right up to the limit", () => {
    expect(validate(normalise({ ...valid, notes: "a".repeat(LIMITS.notes) }), NOW).notes).toBeUndefined();
  });
  it("falls back to an accident claim for an unknown enquiry type", () => {
    expect(normalise({ enquiry_type: "<img>" }).enquiry_type).toBe("accident-claim");
  });
});

describe("payload", () => {
  it("includes accident details only for accident claims, and reply-to only with an email", () => {
    const claim = buildPayload(normalise(valid), "AA-261213-ABCD", "https://example.test/");
    expect(claim["Accident date"]).toBe("2026-12-10");
    expect(claim["Vehicle registration"]).toBe("AB12 CDE");
    expect(claim._replyto).toBeUndefined();
    expect(claim._subject).toContain("AA-261213-ABCD");

    const mot = buildPayload(normalise({ ...valid, enquiry_type: "mot", email: "Sam@Example.com" }), "R", "");
    expect(mot["Accident date"]).toBeUndefined();
    expect(mot["Location of incident"]).toBeUndefined();
    expect(mot._replyto).toBe("sam@example.com");
  });
  it("makes a readable reference", () => {
    expect(makeReference(NOW, () => 0)).toBe("AA-261213-AAAA");
    expect(makeReference(NOW)).toMatch(/^AA-261213-[A-HJ-NP-Z2-9]{4}$/);
  });
  it("fingerprints the same claim the same way, ignoring formatting", () => {
    const a = fingerprint(normalise(valid));
    expect(fingerprint(normalise({ ...valid, car_reg: "AB12CDE", phone: "07700900123" }))).toBe(a);
    expect(fingerprint(normalise({ ...valid, car_reg: "XY12 ABC" }))).not.toBe(a);
    expect(a).toMatch(/^[0-9a-f]{8}$/);
  });
  it("builds a mailto fallback without internal fields", () => {
    const link = mailtoFallback("garage@example.com", normalise(valid), "AA-1");
    expect(link.startsWith("mailto:garage@example.com?subject=")).toBe(true);
    const body = decodeURIComponent(link.split("&body=")[1]);
    expect(body).toContain("Full name: Sam Taylor");
    expect(body).not.toMatch(/_template|_captcha/);
  });
});

describe("submitClaim", () => {
  const payload = { a: "b" };
  it("succeeds only when the body confirms success", async () => {
    expect(await submitClaim("/x", payload, { fetchImpl: json({ success: "true" }) })).toEqual({ ok: true });
    expect(await submitClaim("/x", payload, { fetchImpl: json({ success: true }) })).toEqual({ ok: true });
  });
  it("treats HTTP 200 with success false as a failure (e.g. form not activated)", async () => {
    const result = await submitClaim("/x", payload, { fetchImpl: json({ success: "false", message: "This form needs Activation." }) });
    expect(result).toMatchObject({ ok: false, reason: "rejected" });
  });
  it("treats HTTP 200 without a success flag, or with an unreadable body, as unconfirmed", async () => {
    expect(await submitClaim("/x", payload, { fetchImpl: json({}) })).toMatchObject({ ok: false, reason: "invalid-response" });
    const html = vi.fn<typeof fetch>().mockResolvedValue(new Response("<html>", { status: 200 }));
    expect(await submitClaim("/x", payload, { fetchImpl: html })).toMatchObject({ ok: false, reason: "invalid-response" });
  });
  it("reports server errors, even with a success body", async () => {
    expect(await submitClaim("/x", payload, { fetchImpl: json({ success: "true" }, 500) })).toMatchObject({ ok: false, reason: "http" });
    const text = vi.fn<typeof fetch>().mockResolvedValue(new Response("busy", { status: 503 }));
    expect(await submitClaim("/x", payload, { fetchImpl: text })).toMatchObject({ ok: false, reason: "http" });
  });
  it("reports network failures without throwing", async () => {
    const offline = vi.fn<typeof fetch>().mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await submitClaim("/x", payload, { fetchImpl: offline })).toMatchObject({ ok: false, reason: "network" });
  });
  it("gives up after the timeout", async () => {
    const hang = vi.fn<typeof fetch>((_url, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
    }));
    expect(await submitClaim("/x", payload, { fetchImpl: hang, timeoutMs: 20 })).toEqual({ ok: false, reason: "timeout" });
  });
  it("posts JSON without cookies", async () => {
    const fetchImpl = json({ success: "true" });
    await submitClaim("https://formsubmit.example/ajax/id", payload, { fetchImpl });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://formsubmit.example/ajax/id");
    expect(init).toMatchObject({ method: "POST", credentials: "omit", body: JSON.stringify(payload) });
  });
});
