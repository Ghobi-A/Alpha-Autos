/*
 * Everything crawlers read, generated from the same data as the pages:
 * per-page <head> tags and JSON-LD, robots.txt, sitemap.xml, llms.txt and llms-full.txt.
 * Written into dist/ by scripts/prerender.mjs.
 */
import { HOME_FAQS, type Faq } from "../content/faq";
import { SERVICE_PAGES, servicePage } from "../content/services";
import { BUSINESS, SERVICES } from "./business";
import { ROUTES, routeById, type Route } from "./routes";
import { SITE, absolute } from "./site";

export const OG_IMAGE = { path: "img/og-image.jpg", width: 1200, height: 630, alt: "Alphas Auto Ltd: accident claims, bodywork and mechanical repairs in Tottenham, North London" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const json = (data: unknown) => JSON.stringify(data, null, 0).replace(/</g, "\\u003c");
export const pageUrl = (route: Route) => absolute(route.path);

const BUSINESS_ID = `${SITE.url}#business`;
const WEBSITE_ID = `${SITE.url}#website`;

function businessNode() {
  const node: Record<string, unknown> = {
    "@type": ["AutoBodyShop", "AutoRepair"],
    "@id": BUSINESS_ID,
    name: BUSINESS.name,
    url: SITE.url,
    logo: absolute("img/logo-light.webp"),
    image: [absolute(OG_IMAGE.path), absolute("img/aston-martin-booth.webp")],
    email: BUSINESS.email,
    telephone: BUSINESS.phones[0].e164,
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS.trading.street,
      addressLocality: BUSINESS.trading.locality,
      postalCode: BUSINESS.trading.postcode,
      addressCountry: "GB",
    },
    areaServed: [{ "@type": "City", name: "London" }],
    contactPoint: BUSINESS.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.e164, contactType: "customer service", name: p.label, areaServed: "GB", availableLanguage: "en" })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: SERVICE_PAGES.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.serviceType, url: absolute(s.id + "/") },
      })),
    },
  };
  if (BUSINESS.googleProfileUrl || BUSINESS.social.length) node.sameAs = [BUSINESS.googleProfileUrl, ...BUSINESS.social.map((s) => s.url)].filter(Boolean);
  if (BUSINESS.openingHours) node.openingHours = BUSINESS.openingHours;
  // No aggregateRating/review: ratings a business publishes about itself aren't eligible for review
  // rich results, and the figures can't be kept in sync with Google automatically.
  return node;
}

function breadcrumbs(route: Route) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
      { "@type": "ListItem", position: 2, name: route.label, item: pageUrl(route) },
    ],
  };
}

export function jsonLd(route: Route): object | null {
  if (!route.indexable) return null;
  const page = { "@type": "WebPage", "@id": `${pageUrl(route)}#webpage`, url: pageUrl(route), name: route.title, description: route.description, isPartOf: { "@id": WEBSITE_ID }, inLanguage: "en-GB", about: { "@id": BUSINESS_ID } };
  const graph: object[] = [
    { "@type": "WebSite", "@id": WEBSITE_ID, url: SITE.url, name: BUSINESS.name, inLanguage: "en-GB", publisher: { "@id": BUSINESS_ID } },
    businessNode(),
    page,
  ];
  const service = servicePage(route.id);
  if (service) {
    graph.push({
      "@type": "Service",
      "@id": `${pageUrl(route)}#service`,
      name: service.serviceType,
      serviceType: service.serviceType,
      description: route.description,
      url: pageUrl(route),
      provider: { "@id": BUSINESS_ID },
      areaServed: [{ "@type": "City", name: "London" }],
    });
  }
  if (route.id !== "home") graph.push(breadcrumbs(route));
  return { "@context": "https://schema.org", "@graph": graph };
}

/** The tags between <!-- METADATA:START --> and <!-- METADATA:END --> for one page. */
export function headTags(route: Route, root: string): string {
  const url = pageUrl(route);
  const image = absolute(OG_IMAGE.path);
  const lines = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    route.indexable ? `<link rel="canonical" href="${url}" />` : `<meta name="robots" content="noindex" />`,
    `<meta name="theme-color" content="#121314" />`,
    `<meta name="referrer" content="strict-origin-when-cross-origin" />`,
    `<meta name="format-detection" content="telephone=yes" />`,
    `<link rel="icon" type="image/png" sizes="64x64" href="${root}img/favicon.png" />`,
    `<link rel="apple-touch-icon" href="${root}img/apple-touch-icon.png" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(BUSINESS.name)}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    route.indexable ? `<meta property="og:url" content="${url}" />` : "",
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="${OG_IMAGE.width}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE.height}" />`,
    `<meta property="og:image:alt" content="${esc(OG_IMAGE.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${esc(OG_IMAGE.alt)}" />`,
    route.id === "home" && SITE.googleVerification ? `<meta name="google-site-verification" content="${esc(SITE.googleVerification)}" />` : "",
    route.id === "home" && SITE.bingVerification ? `<meta name="msvalidate.01" content="${esc(SITE.bingVerification)}" />` : "",
    route.indexable ? `<link rel="sitemap" type="application/xml" href="${root}sitemap.xml" />` : "",
  ];
  const ld = jsonLd(route);
  if (ld) lines.push(`<script type="application/ld+json">${json(ld)}</script>`);
  return lines.filter(Boolean).join("\n    ");
}

/** robots.txt. Crawlers only read it at the root of a host, so on GitHub Pages
 *  (ghobi-a.github.io/Alpha-Autos/) it takes effect once a custom domain is used. */
export function robotsTxt(): string {
  const training = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "meta-externalagent"];
  const answer = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"];
  return [
    `# ${BUSINESS.name}`,
    "# Search engines and everything else: welcome.",
    "User-agent: *",
    "Allow: /",
    "",
    "# AI search and answer assistants, which fetch pages to cite them in answers: welcome.",
    ...answer.map((a) => `User-agent: ${a}`),
    "Allow: /",
    "",
    `# AI model-training crawlers: ${SITE.allowAiTraining ? "allowed" : "not allowed"} (business decision, set VITE_ALLOW_AI_TRAINING).`,
    "# This does not affect Google or Bing search, or AI answer assistants above.",
    ...training.map((a) => `User-agent: ${a}`),
    SITE.allowAiTraining ? "Allow: /" : "Disallow: /",
    "",
    `Sitemap: ${absolute("sitemap.xml")}`,
    "",
  ].join("\n");
}

export function sitemapXml(lastmod: string): string {
  const urls = ROUTES.filter((r) => r.indexable).map((r) =>
    `  <url>\n    <loc>${pageUrl(r)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

const contactLines = () => [
  `- Phone (office): ${BUSINESS.phones[0].display} (${BUSINESS.phones[0].e164})`,
  `- Phone (mobile): ${BUSINESS.phones[1].display} (${BUSINESS.phones[1].e164})`,
  `- Email: ${BUSINESS.email}`,
  `- Workshop (trading address): ${BUSINESS.trading.lines.join(", ")}`,
  `- Storage facility: ${BUSINESS.storage.lines.join(", ")}`,
  `- Area: based in ${BUSINESS.area}`,
];

/** llms.txt (llmstxt.org): a short, factual map of the site for language-model tools. */
export function llmsTxt(): string {
  return [
    `# ${BUSINESS.name}`,
    "",
    `> ${BUSINESS.name} is a vehicle accident claim management, bodywork and mechanical repair business with a workshop at ${BUSINESS.trading.lines.join(", ")} (Tottenham, North London). Services: accident claim management with insurer liaison, recovery and replacement vehicles; accident repairs, bodywork and paint in its own spray booth; mechanical repairs and diagnostics; MOT; and Audatex engineer's reports.`,
    "",
    "## Contact",
    "",
    ...contactLines(),
    "",
    "## Services",
    "",
    ...SERVICE_PAGES.map((s) => `- [${routeById(s.id).label}](${absolute(s.id + "/")}): ${s.lede}`),
    "",
    "## Customers",
    "",
    `- [Home page, with common questions](${SITE.url})`,
    `- [Privacy notice](${absolute("privacy/")}): how enquiry form data is used`,
    "",
    "## Optional",
    "",
    `- [Full text of the service pages and FAQs](${absolute("llms-full.txt")})`,
    "",
  ].join("\n");
}

const faqMd = (faqs: Faq[]) => faqs.flatMap((f) => [`### ${f.q}`, "", ...f.a.flatMap((p) => [p, ""])]);

/** llms-full.txt: the substance of every page as plain Markdown. */
export function llmsFullTxt(): string {
  const out = [
    `# ${BUSINESS.name}: full site text`,
    "",
    `Source: ${SITE.url}`,
    "",
    "## Contact",
    "",
    ...contactLines(),
    "",
    "## Services at a glance",
    "",
    ...SERVICES.map((s) => `- **${s.title}**: ${s.text}`),
    "",
    "## Common questions",
    "",
    ...faqMd(HOME_FAQS),
  ];
  for (const s of SERVICE_PAGES) {
    out.push(`## ${s.h1}`, "", `URL: ${absolute(s.id + "/")}`, "", s.lede, "", ...s.intro.flatMap((p) => [p, ""]),
      `**${s.includedTitle}:**`, "", ...s.included.map((i) => `- ${i}`), "");
    if (s.steps) out.push("**How it works:**", "", ...s.steps.map((st, i) => `${i + 1}. ${st.title}: ${st.text}`), "");
    for (const sec of s.sections ?? []) out.push(`### ${sec.title}`, "", ...sec.body.flatMap((p) => [p, ""]), ...(sec.list ?? []).map((l) => `- ${l}`), ...(sec.list ? [""] : []));
    out.push(...faqMd(s.faqs));
  }
  return out.join("\n");
}
