# Alphas Auto Ltd website

Single-page site for Alphas Auto Ltd: accident claim management, bodywork, mechanical repairs, MOT, diagnostics and Audatex engineer's reports.

Built on the same stack as the [portfolio](https://github.com/Ghobi-A/portfolio): Vite + React 19, prerendered to static HTML and hydrated, with GSAP ScrollTrigger, Lenis smooth scrolling, Motion and a React Three Fiber shader in the engineer's-reports band. White and orange with charcoal bands; Montserrat headings, Inter Tight body text.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check, build, prerender into dist/
npm run preview   # serve dist/
```

Pushing to `main` deploys `dist/` to GitHub Pages (`.github/workflows/deploy-pages.yml`). In the repo settings, set Pages → Source to "GitHub Actions".

## Where things live

| What | File |
| --- | --- |
| Phone numbers, email, addresses, rating, services | `src/lib/business.ts` |
| Claim form fields and submission | `src/components/ClaimForm.tsx` |
| Scroll animation (reveals, parallax, counters) | `src/components/Choreography.tsx` |
| Flow-field shader (reports band) | `src/components/flowShader.ts`, `FlowField.tsx` |
| Styles and colours | `src/styles.css` (`--orange`, `--ink`, ...) |
| Photos and logo | `public/img/` |
| Booth video (muted loop, 7.5s, ~1 MB) | `public/video/` |

## Claim form

The form posts to [FormSubmit](https://formsubmit.co), which emails each claim to `Alphasauto1@gmail.com`. **The first submission triggers a one-time activation email to that inbox: click the link in it, or later claims won't be delivered.** To use another service (Formspree, Web3Forms, your own backend), change `FORM_ENDPOINT` in `src/lib/business.ts`.

## Motion

Motion follows the visitor's system reduced-motion setting, and the footer has a "Motion: on/off" toggle that overrides it. The WebGL field is skipped on devices without a GPU or with data saver on. Everything is readable with JavaScript off.

## To do

- Workshop photos are Google Business Profile sizes (about 510px tall). Full-resolution originals from the phone would look sharper on large screens.
- Add Facebook / Instagram / TikTok links once the URLs are confirmed.
- Point a custom domain at GitHub Pages if wanted.
