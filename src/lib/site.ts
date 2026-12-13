/*
 * Deployment settings. Everything here can be overridden at build time with
 * environment variables, so moving to a custom domain is a one-line change:
 *
 *   VITE_SITE_URL=https://www.example.co.uk/ npm run build
 *
 * The default is where the site is actually published today (GitHub Pages).
 */
const env = (import.meta.env ?? {}) as Record<string, string | undefined>;

function normaliseUrl(value: string): string {
  const url = new URL(value);
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  url.search = "";
  url.hash = "";
  return url.toString();
}

export const SITE = {
  /** Absolute production URL, with trailing slash. Used for canonical, Open Graph, sitemap and JSON-LD. */
  url: normaliseUrl(env.VITE_SITE_URL || "https://ghobi-a.github.io/Alpha-Autos/"),
  locale: "en_GB",
  /** Search engine verification tokens (the content="" value of the meta tag each tool gives you). */
  googleVerification: env.VITE_GOOGLE_SITE_VERIFICATION || "",
  bingVerification: env.VITE_BING_SITE_VERIFICATION || "",
  /**
   * Whether robots.txt lets AI *training* crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot...) in.
   * Search crawlers and AI *search/answer* crawlers are always allowed. Business decision: see docs/SEO.md.
   */
  allowAiTraining: (env.VITE_ALLOW_AI_TRAINING ?? "true") !== "false",
};

/** Path part of the production URL ("/Alpha-Autos/" on GitHub Pages, "/" on a custom domain). */
export const BASE_PATH = new URL(SITE.url).pathname;

/** Absolute URL for a path relative to the site root ("img/x.webp", "mot/"). */
export const absolute = (path = ""): string => new URL(path.replace(/^\.?\//, ""), SITE.url).toString();
