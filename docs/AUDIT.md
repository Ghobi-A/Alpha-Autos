# Production readiness audit: Alphas Auto Ltd website

- **Audited revision:** `69e969c` (`main` and the default branch `claude/gallant-ride-654v4a`, identical)
- **Branch with fixes:** `claude/production-readiness-audit`
- **Date:** 13 December 2026

## Summary

The site looked good but was not ready to take real claims. The form could tell a customer their
claim had been received when it had not. Deploys from `main` were blocked. The page published
customers' number plates, had no privacy notice, carried unverified marketing claims in
structured data, and missed the legally required company details. It also failed accessibility
checks and loaded slowly on phones.

All of those that can be fixed in code are fixed, with tests. The design is the same (orange,
white and charcoal, workshop photography, the type, the motion), with the hero now showing the
Aston Martin spray-booth photo as requested. Some gimmicks were removed, and credibility and
enquiry paths come first.

**Readiness: not yet ready to promote as production.** The code is ready. Launch is blocked on
owner actions that cannot be done from the repository (see [Blockers](#blockers)): allowing `main`
to deploy, adding the Companies House details, and activating and test-sending the form.

## Results: before and after

Lab data only. Lighthouse 12 with default simulated throttling (mobile: Moto G Power-class device,
slow 4G; desktop preset), 3 cold runs each, home page. Both builds served the same way from a
local server that gzips like GitHub Pages. **No field data (CrUX) exists for this site**, and INP
can only be measured in the field; Total Blocking Time is the lab proxy.

| Metric | Target | Before (`69e969c`) | After |
|---|---|---|---|
| Performance, mobile | ≥ 90 | 82, 82, 82 | 97, 98, 98 |
| Performance, desktop | ≥ 95 | 99, 99, 99 | 100, 100, 100 |
| Accessibility | 100 | 92 | 100 |
| Best practices | ≥ 95 | 100 | 100 |
| SEO | 100 | 100 | 100 |
| LCP, mobile | ≤ 2.5 s | 4.4 s | 2.3–2.4 s |
| LCP, desktop | ≤ 2.5 s | 0.8–0.9 s | 0.5–0.6 s |
| CLS | ≤ 0.1 | 0 / 0.001 | 0 |
| TBT, mobile (INP proxy) | ≤ 200 ms | 50–80 ms | 20–90 ms |
| Page weight (home, mobile) | | 1,807 KiB | 343 KiB |
| JavaScript transferred | | 174 KiB | 141 KiB |
| Main JS bundle | | 538 KB (180 KB gzip) | 306 KB (92 KB gzip) |
| WebGL chunk | | 924 KB (245 KB gzip): three.js + React Three Fiber | 7.6 KB (3.5 KB gzip): raw WebGL |
| axe violations (WCAG 2.2 AA) | 0 | 51 nodes: `color-contrast` (46), `aria-prohibited-attr` (5) | 0 on all pages, with and without reduced motion |
| Horizontal overflow | none | at all 7 widths (329 px at 320, 1,969 px at 1920) | none |
| Console errors | none | React hydration error #418 under reduced motion | none |

An earlier "before" measurement without gzip scored 66 on mobile with an LCP of 6.5 s; the table
uses the fairer gzip figures. A service page (`/accident-claims/`) scored 98 on mobile (LCP 2.3 s) and 100 on desktop.

Screenshots: [`audit/hero-390.jpg`](audit/hero-390.jpg), [`audit/hero-1440.jpg`](audit/hero-1440.jpg)
(the "before" plate is blurred here; it was readable on the live site). Full-page captures at
320, 375, 390, 768, 1024, 1440 and 1920 px were taken and inspected for both builds; they are not
committed, to keep the repository small.

## Method

- Real browser checks with Playwright/Chromium at 320, 375, 390, 768, 1024, 1440 and 1920 px:
  full-page screenshots inspected by eye, scroll-through so every animation fires, overflow
  detection, console and network errors, and viewport captures part-way through the pinned gallery.
- axe-core (WCAG 2.0/2.1/2.2 A and AA plus best practice) on every page, mobile and desktop, with and
  without reduced motion. Manual keyboard and focus checks (now automated in `e2e/`).
- Lighthouse as above. Bundle composition from the Vite build.
- Source review of every component, the form logic, the build, and the workflows; dependency audit.
- Form tests against **mocked** FormSubmit responses only. **No submission was sent to the real
  inbox**, and formsubmit.co was not reachable from the build environment.

## Findings

Severity: **P0** stops launch or harms customers; **P1** serious; **P2** should fix; **P3** minor.
Status: **Fixed** (with the test that guards it), **Owner** (needs the owner), **Follow-up**.

### P0

**P0-1. The form could show "sent" when nothing was sent.** Fixed.
`ClaimForm` threw only on a non-2xx status and otherwise showed the thank-you. FormSubmit answers
**HTTP 200 with `"success": "false"`** when it refuses a submission, for example before the inbox
has activated the form, which was the state of a new deployment. A customer would be told their
claim had been received while it was dropped.
*Reproduce on `69e969c`:* serve the build, mock `formsubmit.co/ajax/*` to return 200
`{"success":"false"}`, submit valid details: the success panel shows.
*Fix:* `submitClaim` (`src/lib/claim.ts`) treats a claim as sent only when the body says
`success: true`/`"true"`. Every other outcome (success false, missing flag, non-JSON, 4xx/5xx,
network error, 15 s timeout) returns a typed failure. The form then says "Your details have not
been sent", keeps the data, offers the phone and a pre-filled email, and turns the button into
"Try again". The hidden spam field also no longer fakes success (if autofill ever filled it, a
real person would have been misled).
*Tests:* `src/lib/claim.test.ts` (`submitClaim` cases), `src/components/ClaimForm.test.tsx`,
`e2e/site.spec.ts` ("claim form (FormSubmit mocked)").

**P0-2. Production cannot deploy from `main`.** Owner.
Runs `48863204840` and `48863002051`: "Branch "main" is not allowed to deploy to github-pages due to
environment protection rules." The live site was deployed from the dev branch, which is also the
default branch. *Fix in code:* the workflow deploys from `main` only and runs all quality gates
first. *Owner:* allow `main` in the environment (docs/DEPLOYMENT.md). Protections were not changed.

**P0-3. Company details required by law are missing.** Owner.
No company number, place of registration or registered office anywhere (Companies (Trading
Disclosures) Regulations 2008). The footer and privacy notice now show them automatically once
the values are set; nothing was invented. See OWNER-DECISIONS 1.1–1.3.

**P0-4. Personal data collected with no privacy notice.** Fixed (content to be confirmed).
The form sent names, phone numbers, registrations and accident details to a third party
(FormSubmit, then Gmail), with no notice. *Fix:* `/privacy/` (controller, purposes, lawful bases:
Art. 6(1)(b), (f), (c); processors; transfers; retention criteria; rights; ICO), linked from the form,
footer and every page. The form asks customers not to include medical or injury details. No cookies
or analytics are used, and the page says so. Owner to confirm the details (OWNER-DECISIONS 1.6).

### P1

**P1-1. Customers' number plates were published.** Fixed, with a follow-up.
Readable plates in 9 photos, including the hero. Blurred and checked at full zoom; the old hero is
no longer used. *Follow-up:* the originals remain in git history and on the live site until this
is deployed (OWNER-DECISIONS 5.1). Video frames were checked: no plates or people.

**P1-2. Slow on phones: LCP 4.4 s.** Fixed.
The LCP element was the hero paragraph: 93% of the time was "render delay" because an inline
script hid the hero (`intro-pending`) until JavaScript ran its intro. The 1 MB booth video
downloaded at page load, three gallery images loaded eagerly, and 275 KB of JavaScript was unused.
*Fix:* the hero intro is CSS that starts at first paint. GSAP, ScrollTrigger and Lenis load after
hydration, and not at all under reduced motion. Motion and three.js/React Three Fiber were replaced
by GSAP and a 7.6 KB WebGL renderer. The video uses `preload="none"`, plays only when on screen, and
its poster is a lazy image. Responsive images: a landscape crop for the mobile hero band and a
smaller logo. Fonts are self-hosted, Latin subset only, and the heading and body fonts are preloaded.

**P1-3. Accessibility failures (WCAG 2.2 AA).** Fixed.
- Contrast: white on orange buttons 3.4:1 (needs 4.5:1), input underlines 1.52:1 (needs 3:1),
  placeholders 2.28:1, the scrubbed statement text at 0.12 opacity. New tokens `--orange-ui`
  (#c94d0a, 4.9:1 with white) and `--orange-text`; the brand orange stays for large accents.
- `aria-label` on elements that don't allow it (split-text headings): the text is now in an
  `sr-only` copy plus an `aria-hidden` animated copy.
- The auto-hiding header could hide while it held keyboard focus. It now never hides while focused.
- Mobile menu: focus moves into it, Tab is trapped, Escape closes it and returns focus, the page
  can't scroll behind it, and it closes on resize.
- The looping video had no pause control (WCAG 2.2.2). It now has a pause/play button and never plays
  under reduced motion.
- The pinned gallery could not be used with a keyboard. It is now a focusable region with
  instructions; the arrow keys, Home and End move through it; there is a "Skip the photo reel" link;
  every image has meaningful alt text.
- The skip link went to the hero; it now goes to `main`.
- Form: error summary with links (focused on submit), errors tied to fields with
  `aria-describedby`, `aria-invalid`, a polite status region for "Sending…", the success heading
  focused.
- Reduced motion: no smooth scrolling, no scroll animation, no autoplay, no marquee movement;
  content is identical. A footer toggle lets visitors override their system setting.
*Tests:* axe on every page in e2e; keyboard tests for the skip link, menu, gallery and video.

**P1-4. Hydration error under reduced motion.** Fixed.
React error #418: `MotionToggle` rendered different text on the server and the client. Components
that depend on the browser now read state through `useSyncExternalStore` with a server snapshot.
The e2e tests fail on any console error or warning.

**P1-5. Horizontal scrolling at every screen width.** Fixed.
The rotated, scaled marquee band was 9–49 px wider than the viewport, and left a white strip beside
the mobile hero. It is now clipped in its own wrapper. *Test:* e2e overflow check on every page.

**P1-6. Misleading or unverified claims in structured data and copy.** Fixed in markup; Owner for copy.
The JSON-LD included `aggregateRating` 5.0 from 10 reviews (self-serving review markup, which Google
ignores and which goes stale), the Google wordmark had been redrawn in brand colours (implies
endorsement), and copy claimed "Over 20 years", "Serving all of the UK", "24/7 recovery" and
"Insurance-approved". The rating markup and the fake wordmark are gone. "Serving all of the UK" was
softened. Every unverified statement is flagged in `business.ts`, printed by the build, and
listed in OWNER-DECISIONS section 3.

**P1-7. Form lacked basic robustness.** Fixed.
No length limits, no registration, phone or date checks, no timeout, nothing to stop double
submissions, nothing for visitors without JavaScript. Now: input cleaning and length limits; UK
registration, UK/international phone and email checks; accident date not in the future or
implausibly old; accident fields only for accident claims; a 15 s timeout; a sending lock;
detection of a repeat send within 30 minutes (with "send anyway"); a reference number customers can
quote; and a no-JavaScript fallback that posts straight to FormSubmit and lands on `/thanks/`.
Spam: the honeypot plus a minimum fill time (a fast human just waits on "Sending…").

### P2

**P2-1. No tests, lint or CI gates.** Fixed: Vitest + Testing Library (56 tests), Playwright + axe
(21 tests × 5 browser projects), ESLint with `jsx-a11y` and React Hooks, a CI workflow, and the
same gates in the deploy workflow plus a post-deploy smoke check.

**P2-2. Social sharing broken.** Fixed. `og:image` was relative (ignored by Facebook, LinkedIn,
WhatsApp). Now an absolute 1200×630 image with the logo, services and phone number.

**P2-3. Thin for local search.** Fixed. One page only, no sitemap or robots.txt. Added five real
service pages (not doorway pages), FAQs, breadcrumbs, per-page metadata, sitemap, robots.txt with
separate rules for AI answer engines and training crawlers, and llms.txt. See docs/SEO.md.

**P2-4. Layout defects.** Fixed. The booth video frame covered its caption on mobile; a ~430 px gap
appeared before the gallery at 1440 px; mobile sections had ~176 px gaps (now `clamp(64px, 10vw,
152px)`); the marquee overflow (P1-5).

**P2-5. No Content Security Policy.** Fixed within Pages' limits: a meta CSP on every page (hashed
inline script, form posts only to FormSubmit). Pages cannot send real headers, so clickjacking
protection (`frame-ancestors`) is not possible there. See docs/DEPLOYMENT.md.

**P2-6. Deploy workflow on deprecated Node 20 actions, tags unpinned.** Fixed. Pinned by SHA;
configure-pages v6 and deploy-pages v5.

**P2-7. Choreography warnings on pages without every section.** Fixed. GSAP warned about missing
targets on service pages; each animation now checks its target exists.

### P3

- Removed gimmicks: animated counters, the GPU-probe inline script, an infinite pulse (now 3 cycles).
- Removed three unused logo files; logo 62 KB → 27 KB (18 KB variant for small screens).
- Footer toggle renamed "Animations: on/off".
- Notes field allowed exactly 1,000 characters by its `maxLength` but rejected exactly 1,000 in
  validation (found while writing tests). Fixed, with a test.

## Security and supply chain

- `npm audit`: 0 vulnerabilities (production and dev). Dependencies are pinned to exact versions;
  CI runs `npm audit --omit=dev --audit-level=high`.
- Runtime dependencies cut from 9 to 4: react, react-dom, gsap, lenis.
- No `dangerouslySetInnerHTML` except JSON-LD, which is generated from constants and escapes `<`.
- Form input is cleaned (control characters and angle brackets stripped) and length-limited before
  sending. FormSubmit's table template renders the email.
- External links use `rel="noopener noreferrer"`. Requests omit credentials.
- Fonts are self-hosted (no Google Fonts request).

## Blockers

These must be done before the site is promoted as production:

1. Allow `main` to deploy to `github-pages` (DEPLOYMENT.md step 1).
2. Companies House number, place of registration and registered office (OWNER-DECISIONS 1.1–1.3).
3. Activate FormSubmit, confirm the response format, and send a real test enquiry yourself (2.1–2.3).
4. Confirm or correct the rating, quote and marketing claims (section 3).
5. Get advice on FCA claims-management and credit-hire disclosures (1.4–1.5).

## Follow-ups

- Decide whether FormSubmit is acceptable as a processor (2.4).
- Custom domain, then Search Console and Bing, and robots.txt takes effect (docs/SEO.md).
- Rewrite git history to drop the unblurred photos, if wanted (destructive: only with the owner's go-ahead).
- Firefox and WebKit e2e runs happen in CI; locally only Chromium was available. **They have not yet
  been seen to pass**, so check the first CI run on the pull request.
- Real-user data: after launch, watch Core Web Vitals in Search Console (field LCP, INP, CLS).
- Sharper original photos for the gallery.

## Self-review: limits of this work

- Lab scores came from one machine; CI and real phones will differ. The mobile LCP margin is small
  (2.3–2.4 s against 2.5 s), and simulated LCP is attributed to the header logo because the hero
  heading and photo animate in. Real-user LCP should be watched after launch.
- The FormSubmit success format matches its documentation but could not be checked live.
- The privacy notice and regulatory flags are not legal advice.
- Animations were kept close to the original. Under reduced motion nothing animates, which some
  may find plain; that is intended.
