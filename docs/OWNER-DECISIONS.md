# Decisions and confirmations needed from the business owner

The site is built so that nothing here was guessed. Each item below is either missing or
carried over from the old site without evidence. `npm run build` prints the open items.

**Blocker** means the site should not be promoted as production-ready until it is resolved.

## 1. Legal and regulatory

| # | Item | Why | What to do | Status |
|---|---|---|---|---|
| 1.1 | **Companies House number** | A limited company's website must show its registered number, place of registration and registered office (Companies (Trading Disclosures) Regulations 2008). | Set `COMPANY_NUMBER` as a repository variable (see `.env.example`). It then appears in the footer and privacy notice. | **Blocker** |
| 1.2 | **Registered office address** | Same regulation. It may differ from 1 Lansdowne Road. | Set `REGISTERED_OFFICE`. | **Blocker** |
| 1.3 | **Place of registration** | Same regulation ("Registered in England and Wales" or similar). I did not assume it. | Tell the developer; one line in `src/components/Contact.tsx`. | **Blocker** |
| 1.4 | **FCA: claims management** | In Great Britain, some claims management activity (notably personal injury claims, including referring them to solicitors) needs FCA authorisation. The accident-claims page invites injured customers to call. | Confirm with an adviser whether any service needs FCA authorisation. If you are authorised, add the firm reference number and the FCA disclosure. If you only handle vehicle damage, consider saying so. | Needs advice |
| 1.5 | **Replacement vehicles (credit hire)** | If replacement cars are provided on credit hire terms, consumer credit rules and disclosure duties may apply. | Confirm with an adviser how replacement vehicles are provided and whether the site needs a disclosure. The site makes no cost or "free" promises. | Needs advice |
| 1.6 | **Privacy notice content** | `/privacy/` names Alphas Auto Ltd as controller, FormSubmit and Google as processors, gives the lawful bases and lists your rights. No retention period is stated, only the criteria. | Read it. Confirm: (a) how long enquiries are kept in the inbox and any records, then add the period; (b) whether you are registered with the ICO (data protection fee) and want the number shown; (c) the contact for privacy requests. | Confirm |
| 1.7 | **MOT** | The site offers MOT testing. If MOTs are done by a partner test centre rather than at your own authorised test station, the wording should say so. | Confirm, and give the VTS number if you want it shown. | Confirm |

## 2. Claim form (FormSubmit)

| # | Item | What to do | Status |
|---|---|---|---|
| 2.1 | **Activate the form** | FormSubmit sends a one-time activation email to Alphasauto1@gmail.com after the first real submission. Until the link is clicked, claims are not delivered. The new form tells the customer clearly that nothing was sent (it no longer shows a false "thank you"). **Do this before launch:** submit one test enquiry yourself, click the activation link, then send a second test and confirm it arrives. | **Blocker** |
| 2.2 | **Use the alias** | After activation FormSubmit can give a random alias. Set it as `FORMSUBMIT_ID` so the inbox address is not in the form's source. | Recommended |
| 2.3 | **Confirm the response format** | The form treats a claim as sent only when FormSubmit's AJAX response contains `"success": "true"` (or `true`). This matches FormSubmit's documented AJAX response, but I could not reach formsubmit.co from the build environment to re-check it. During the test in 2.1, open the browser's developer tools (Network tab) and check the response. If it differs, the check in `src/lib/claim.ts` (`submitClaim`) must be adjusted. | **Blocker** (tied to 2.1) |
| 2.4 | **Is FormSubmit suitable?** | FormSubmit is a free, third-party service; data is processed outside your control and may be processed outside the UK. Check whether it offers a data processing agreement and where it stores submissions. If it cannot meet UK GDPR processor requirements, move to a provider that offers a DPA (for example Formspree, Basin, or your own endpoint). Only `FORM_ENDPOINT`/`FORM_ACTION` and the success check in `submitClaim` need to change. | Decide |
| 2.5 | **Spam** | Protection is a hidden honeypot field, a minimum fill time and FormSubmit's own filtering. FormSubmit's CAPTCHA is turned off for the JavaScript path (it can't be shown in an AJAX request) but still applies to the no-JavaScript fallback. If spam becomes a problem, add a CAPTCHA provider (needs a privacy-notice update). | Monitor |

## 3. Claims on the page (keep, change or remove)

These are on the live site today. They are kept, with softer wording where noted, but are flagged in `src/lib/business.ts` as unverified.

| # | Statement | Where | Notes |
|---|---|---|---|
| 3.1 | **Google rating "5.0 from 10 reviews"** and the quote "Work was carried out to a very good standard." | Hero, reviews section | Must match your live Google Business Profile exactly; re-check before launch and whenever it changes. The review markup in the old structured data was removed: Google does not show star ratings for reviews a business publishes about itself, and stale figures risk being misleading. |
| 3.2 | "Over 20 years of trusted service" | Statement section, "20+ years" stat | Confirm the business (or its people) has 20+ years' trading history. If the company is younger, say e.g. "Over 20 years' experience". |
| 3.3 | "Serving customers across the UK" (was "Serving all of the UK") | Stats, structured data | Softened. Confirm you do take work from across the UK; otherwise say "North London and surrounding areas". |
| 3.4 | "24/7 recovery" | Stats | Confirm recovery really is available at any hour. The header phone number also has a green "available" dot (kept from the original design); remove it if calls are not answered around the clock. |
| 3.5 | "Insurance-approved report format" | Engineer's reports section | Approved by whom? If no insurer approval exists, change to "Reports in the format insurers use" or similar. |
| 3.6 | "Trusted by garages and body shops" | Engineer's reports section | Fine if true; consider naming clients with permission. |

## 4. Profiles, links and listings

| # | Item | What to do |
|---|---|---|
| 4.1 | Google Business Profile URL | Send the share link. It will be linked from the reviews section and added to structured data (`sameAs`). |
| 4.2 | Social profiles (Facebook, Instagram, TikTok, ...) | Send only accounts you control and keep active. |
| 4.3 | Opening hours | Not shown anywhere until you confirm them. Once confirmed they go on the page, in structured data, and must match Google. |
| 4.4 | Name, address, phone consistency | The site uses "Alphas Auto Ltd", 1 Lansdowne Road, London N17 0LL, 020 3051 7633. Make Google, Bing Places, Apple Business Connect, Yell, Facebook etc. match exactly. |

## 5. Photos and video

| # | Item | Notes |
|---|---|---|
| 5.1 | **Number plates** | Visible plates in 8 workshop photos were blurred for this release (a ninth photo with a plate, the old BMW X5 hero, is no longer used and was removed). **The original, unblurred photos are still in the repository's git history** and on the currently deployed site until this branch is deployed. If that matters to you or your customers, the history can be rewritten (a destructive, force-push operation: ask the developer, and only with your explicit go-ahead). |
| 5.2 | **Customer permission** | Photos show customers' cars (no people or plates visible after blurring). The new hero photo (the Aston Martin in the spray booth) shows a technician's hands but no face and no plate. Confirm you are comfortable publishing these vehicles; some owners of distinctive cars object. |
| 5.3 | **Better originals** | Many gallery photos are low-resolution copies (about 510px tall). Full-size originals from the phone would look sharper on large screens. |

## 6. Domain, search and AI crawlers

| # | Item | What to do |
|---|---|---|
| 6.1 | **Custom domain** | Strongly recommended for a business (and needed for robots.txt to take effect, see `docs/SEO.md`). Buy one, follow `docs/DEPLOYMENT.md`, then set `SITE_URL`. Not changed in this work, as instructed. |
| 6.2 | Google Search Console and Bing Webmaster Tools | Verify the site (HTML-tag method: set `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION`), then submit `sitemap.xml`. Best done after the custom domain. |
| 6.3 | AI model training | robots.txt currently **allows** AI training crawlers (and always allows search engines and AI answer assistants). To opt out of training, set `ALLOW_AI_TRAINING=false`. |

## 7. Repository settings (GitHub)

See `docs/DEPLOYMENT.md`. In short: allow `main` to deploy to the `github-pages` environment, make `main` the default branch, and protect it with the CI checks. None of these were changed by this work.
