/** A live Stripe-hosted payment link is public, never an API key. No customer PII is put in the URL. */
export function buildReportPaymentUrl(configured: string | undefined, reference?: string): string | null {
  if (!configured) return null;
  try {
    const url = new URL(configured);
    if (url.protocol !== "https:" || url.hostname !== "buy.stripe.com" || url.port || url.username || url.password || url.search || url.hash || !/^\/[a-zA-Z0-9]+\/?$/.test(url.pathname)) return null;
    if (reference && /^AA-\d{6}-[A-HJ-NP-Z2-9]{4}$/.test(reference)) {
      url.searchParams.set("client_reference_id", reference);
    }
    return url.href;
  } catch {
    return null;
  }
}

export function reportPaymentUrl(reference?: string): string | null {
  return buildReportPaymentUrl(import.meta.env.VITE_ENGINEERS_REPORT_PAYMENT_LINK, reference);
}
