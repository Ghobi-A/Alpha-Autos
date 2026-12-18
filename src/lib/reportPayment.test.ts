import { describe, expect, it } from "vitest";
import { buildReportPaymentUrl } from "./reportPayment";

describe("engineer report checkout link", () => {
  const live = "https://buy.stripe.com/ExamplePayment123";
  it("is disabled if no live link is configured", () => {
    expect(buildReportPaymentUrl(undefined)).toBeNull();
    expect(buildReportPaymentUrl("invalid")).toBeNull();
  });
  it("rejects test mode, untrusted origins, and supplied query data", () => {
    for (const url of ["http://buy.stripe.com/abc", "https://buy.stripe.com.evil.example/abc", "https://buy.stripe.com/test_abc", "https://buy.stripe.com/abc?email=test@example.com", "https://user@buy.stripe.com/abc", "https://buy.stripe.com:123/abc"]) {
      expect(buildReportPaymentUrl(url)).toBeNull();
    }
  });
  it("passes only an existing enquiry reference to hosted checkout", () => {
    expect(buildReportPaymentUrl(live)).toBe(live);
    expect(buildReportPaymentUrl(live, "AA-261218-ABCD")).toBe(live + "?client_reference_id=AA-261218-ABCD");
    expect(buildReportPaymentUrl(live, "customer@example.com")).toBe(live);
  });
});
