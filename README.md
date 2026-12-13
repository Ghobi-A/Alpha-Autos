# Alphas Auto Ltd website

Website for Alphas Auto Ltd, Tottenham, North London: accident claim management, accident
repairs and bodywork, mechanical repairs and diagnostics, MOT, and Audatex engineer's reports.

Vite + React 19, prerendered to static HTML for every page and hydrated in the browser. Motion
(GSAP ScrollTrigger, Lenis, a small WebGL field) loads after first paint, is skipped under
reduced motion, and never hides content from people or crawlers. Hosted on GitHub Pages.

- **Live (current):** https://ghobi-a.github.io/Alpha-Autos/
- **Audit, results and evidence:** [`docs/AUDIT.md`](docs/AUDIT.md)
- **What the owner needs to confirm or decide:** [`docs/OWNER-DECISIONS.md`](docs/OWNER-DECISIONS.md)
- **Deployment and GitHub settings:** [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
- **Search, local SEO and AI crawlers:** [`docs/SEO.md`](docs/SEO.md)

## Commands

```bash
npm ci               # install exactly what package-lock.json lists
npm run dev          # dev server (http://localhost:5173)
npm run build        # type-check, build, prerender every page into dist/
npm run serve        # serve dist/ like GitHub Pages: http://localhost:4173/Alpha-Autos/
npm run lint         # ESLint (TypeScript, React hooks, jsx-a11y)
npm test             # unit and component tests (Vitest + Testing Library)
npm run test:e2e     # Playwright + axe against dist/ (run `npm run build` first)
npm run check        # all of the above, Playwright in Chromium only
```

End-to-end tests need Playwright browsers: `npx playwright install chromium` (CI also runs
Firefox and WebKit). Tests never contact the real form service; every request to
`formsubmit.co` is mocked or blocked.

## Where things live

| What | Where |
|---|---|
| Business facts: phones, email, addresses, rating, marketing claims (and which are unconfirmed) | `src/lib/business.ts` |
| Site URL, verification tokens, AI-crawler choice (from environment variables) | `src/lib/site.ts`, `.env.example` |
| Pages and their titles/descriptions | `src/lib/routes.ts`, `src/pages/` |
| Service page copy, FAQs | `src/content/services.ts`, `src/content/faq.ts` |
| Claim form UI / validation and sending | `src/components/ClaimForm.tsx` / `src/lib/claim.ts` |
| Meta tags, structured data, robots.txt, sitemap, llms.txt | `src/lib/seo.ts` |
| Prerender, CSP, build checks | `scripts/prerender.mjs` |
| Scroll animation | `src/components/Choreography.tsx` (CSS hero intro in `src/styles.css`) |
| Styles and colour tokens | `src/styles.css` |
| Photos, logo, OG image / booth video | `public/img/` / `public/video/` |
| Tests | `src/**/*.test.ts(x)`, `e2e/` |
| CI and deploy | `.github/workflows/` |

## The claim form

Enquiries go to the business inbox through [FormSubmit](https://formsubmit.co).

- With JavaScript, the form validates, sends JSON and shows "sent" **only when FormSubmit's
  response confirms it** (`success: "true"`). Any other outcome (rejected, server error, timeout,
  offline) tells the customer plainly that nothing was sent, keeps what they typed, and offers the
  phone number and an email fallback.
- Without JavaScript it is an ordinary form post; FormSubmit shows its own check and redirects to
  `/thanks/`.
- **Before launch the owner must activate FormSubmit and confirm the response format**
  (OWNER-DECISIONS 2.1–2.3). To change provider, set `VITE_FORM_ENDPOINT` / `VITE_FORM_ACTION`
  and adapt `submitClaim` in `src/lib/claim.ts`.

## Changing content safely

- Business details live once in `src/lib/business.ts`; the pages, structured data, `llms.txt` and
  sitemap all read from it.
- Don't add ratings, testimonials, accreditations, opening hours or service areas unless they are
  true and current. Unconfirmed statements are flagged with `verified: false`, and `npm run build`
  lists them.
- Photos of customers' cars: blur number plates and avoid faces before adding them.
