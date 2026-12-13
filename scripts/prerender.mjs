// Render every route to static HTML and inject it into the client build, so each page is
// complete before JavaScript runs (readable without JS, indexable) and React hydrates it.
// Also writes robots.txt, sitemap.xml, llms.txt and llms-full.txt, and checks the output.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "..", "dist");
const ssr = join(here, "..", "dist-ssr");
const template = readFileSync(join(dist, "index.html"), "utf8");

const fail = (message) => { console.error(`prerender: ${message}`); process.exit(1); };
if (!template.includes("<!--app-html-->")) fail("index.html lost its <!--app-html--> slot");
if (!/<!-- METADATA:START -->[\s\S]*<!-- METADATA:END -->/.test(template)) fail("index.html lost its METADATA region");

const app = await import(pathToFileURL(join(ssr, "entry-server.js")).href);
const { ROUTES, rootFor, render, headTags, robotsTxt, sitemapXml, llmsTxt, llmsFullTxt, pendingConfirmations, SITE } = app;

// Preload the two Latin fonts used above the fold, so text settles without a late swap.
const assets = readdirSync(join(dist, "app"));
const fonts = ["montserrat-latin-wght-normal", "inter-tight-latin-wght-normal"]
  .map((name) => assets.find((f) => f.startsWith(name) && f.endsWith(".woff2")))
  .filter(Boolean);

// Content-Security-Policy as a meta tag (GitHub Pages can't send headers). Inline scripts are
// allowed by hash only; JSON-LD is data, not script, so CSP doesn't apply to it.
const inlineScripts = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const hashes = inlineScripts.map((s) => `'sha256-${createHash("sha256").update(s).digest("base64")}'`);
const formOrigin = "https://formsubmit.co";
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(" ")}`.trim(),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self' ${formOrigin}`,
  `form-action 'self' ${formOrigin}`,
  "base-uri 'self'",
  "object-src 'none'",
  "frame-src 'none'",
].join("; ");

const lastmod = new Date().toISOString().slice(0, 10);
let total = 0;
for (const route of ROUTES) {
  const root = rootFor(route);
  const head = [
    headTags(route, root),
    `<meta http-equiv="Content-Security-Policy" content="${csp}" />`,
    ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${root}app/${f}" />`),
  ].join("\n    ");
  let html = template
    .replace(/<!-- METADATA:START -->[\s\S]*<!-- METADATA:END -->/, `<!-- METADATA:START -->\n    ${head}\n    <!-- METADATA:END -->`)
    .replace(/<html lang="en-GB">/, `<html lang="en-GB" data-route="${route.id}" data-root="${root}">`)
    // Vite writes asset URLs relative to the site root ("./app/..."); make them relative to this page.
    .replace(/(href|src)="\.\/(app|img|video)\//g, `$1="${root}$2/`)
    .replace("<!--app-html-->", render(route));

  if (/(href|src)="\/(app|img|video)\//.test(html) && root.startsWith(".")) fail(`${route.file}: root-absolute asset URL would break under the GitHub Pages subpath`);
  if (html.includes("<!--app-html-->")) fail(`${route.file}: app HTML not injected`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(`${route.file}: expected exactly one <h1>`);
  const out = join(dist, route.file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  total += html.length;
}

writeFileSync(join(dist, "robots.txt"), robotsTxt());
writeFileSync(join(dist, "sitemap.xml"), sitemapXml(lastmod));
writeFileSync(join(dist, "llms.txt"), llmsTxt());
writeFileSync(join(dist, "llms-full.txt"), llmsFullTxt());
rmSync(ssr, { recursive: true, force: true });

console.log(`Prerendered ${ROUTES.length} pages (${(total / 1024).toFixed(0)} KB) for ${SITE.url}`);
const pending = pendingConfirmations();
if (pending.length) {
  console.warn(`\n⚠ ${pending.length} business details still need the owner's confirmation (docs/OWNER-DECISIONS.md):`);
  for (const item of pending) console.warn(`  - ${item}`);
}
