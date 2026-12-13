# Deployment

The site is static: `npm run build` writes plain HTML, CSS, JS, images and crawler files to
`dist/`. GitHub Actions publishes `dist/` to GitHub Pages.

## Why deploys from `main` were failing

On revision `69e969c` both recent `main` runs failed at the deploy step with:

> Branch "main" is not allowed to deploy to github-pages due to environment protection rules.

The `github-pages` environment only allowed the development branch `claude/gallant-ride-654v4a`,
which is also the repository's **default branch**. So the live site was coming from a dev branch,
and the workflow had been patched to deploy from that branch too.

This work does **not** change any repository or environment settings (deployment protections
and production domains need the owner's authorisation). The workflow now deploys from `main` only.
**Until the owner completes step 1 below, merging to `main` will build and test but the deploy job
will be refused, and the currently live site stays as it is.**

## One-time settings for the owner

1. **Allow `main` to deploy.** Settings → Environments → `github-pages` → Deployment branches and
   tags → add `main` (and remove `claude/gallant-ride-654v4a` once `main` has deployed
   successfully). This keeps the protection: only the named branch can deploy.
2. **Make `main` the default branch.** Settings → General → Default branch → `main`.
3. **Protect `main`.** Settings → Rules → Rulesets (or Branches) → require a pull request and these
   status checks: `Type-check, lint, unit tests, build`, `E2E (chromium)`, `E2E (firefox)`,
   `E2E (webkit)`. Lighthouse is informational and should not be required.
4. **Pages source** should already be "GitHub Actions" (Settings → Pages).
5. Optional: delete the old dev branch after step 1 has deployed successfully.

## Workflows

| File | Runs on | What it does |
|---|---|---|
| `.github/workflows/ci.yml` | every pull request, pushes to `main`, manual | `npm audit` (production deps), type-check, ESLint, Vitest, build; Playwright + axe in Chromium (desktop and Pixel 7), Firefox, WebKit (desktop and iPhone); Lighthouse mobile and desktop as an informational summary. |
| `.github/workflows/deploy-pages.yml` | pushes to `main`, manual | The same gates (type-check, lint, unit tests, build, a Chromium smoke test), then deploy, then checks the live URL serves the home page, two inner pages, robots, sitemap, llms.txt, the OG image and the app script. |

Actions are pinned to full commit SHAs (with the version in a comment) so a moved tag can't change
what runs. `configure-pages` and `deploy-pages` were moved to the Node 24 majors (v6 and v5), which
removes the Node 20 deprecation warning the failing runs showed.

## Configuration (repository variables)

Settings → Secrets and variables → Actions → **Variables**. None are secret; all are optional.
See `.env.example` for descriptions.

`SITE_URL`, `FORMSUBMIT_ID`, `COMPANY_NUMBER`, `REGISTERED_OFFICE`, `GOOGLE_SITE_VERIFICATION`,
`BING_SITE_VERIFICATION`, `ALLOW_AI_TRAINING`.

## Asset URLs: repository subpath and custom domain

All asset and page links are **relative** (`./`, `../`), computed per page at build time, so the
same build works at `https://ghobi-a.github.io/Alpha-Autos/` and at the root of a custom domain.
The prerender step fails the build if any root-absolute asset URL (`/app/...`) slips in. Only the
404 page uses absolute links, because GitHub Pages serves it at any depth; it takes its base path
from `SITE_URL`.

Absolute URLs (canonical, Open Graph image, sitemap, structured data, llms.txt) come from
`SITE_URL`. **When the domain changes, set `SITE_URL` and redeploy**; nothing else changes.

## Moving to a custom domain (owner decision, not done)

1. Buy the domain. Add it in Settings → Pages → Custom domain and create the DNS records GitHub
   shows (`A`/`AAAA` or `ALIAS` records for the apex, a `CNAME` for `www`). Tick **Enforce HTTPS** once offered.
2. Verify the domain for the account (Settings → Pages → verified domains) to prevent takeover.
3. Set the repository variable `SITE_URL` to `https://your-domain/` and re-run the deploy workflow.
4. Then add the site to Google Search Console and Bing Webmaster Tools and submit `sitemap.xml`.

## What GitHub Pages can and cannot do (security headers)

| Control | Status |
|---|---|
| HTTPS / HSTS | Served over HTTPS; `github.io` is HSTS-preloaded. On a custom domain, tick "Enforce HTTPS". |
| Content-Security-Policy | Set with a `<meta http-equiv>` tag on every page: scripts only from the site plus one hashed inline script; network requests and form posts only to the site and `formsubmit.co`; no plugins, frames or `<base>` changes. |
| `frame-ancestors` (clickjacking), `X-Frame-Options` | **Not possible**: these only work as real HTTP headers, which Pages cannot set. |
| `Permissions-Policy`, `X-Content-Type-Options`, `Cross-Origin-*` | **Cannot be set** from the repository. |
| `Referrer-Policy` | Set per page with `<meta name="referrer" content="strict-origin-when-cross-origin">`. |
| Caching | Set by GitHub, not configurable. Built scripts and styles have content-hashed names, so a new deploy is never mixed with stale code. |

If headers matter later (for example clickjacking protection), put a CDN such as Cloudflare in
front of Pages and set them there, or move to a host that allows headers (Netlify, Cloudflare Pages).

## Local commands

```bash
npm ci
npm run dev          # Vite dev server
npm run build        # type-check, build, prerender into dist/
npm run serve        # serve dist/ like GitHub Pages: http://localhost:4173/Alpha-Autos/
npm run check        # everything CI runs, with Chromium only
```
