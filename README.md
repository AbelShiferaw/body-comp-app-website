# Obsessed website

Marketing site for **Obsessed** (working name), the app that turns DEXA scans into a 3D avatar with real muscle and fat. Next.js 16 (App Router) + Tailwind CSS 4, hosted on Vercel. The app itself lives in [`AbelShiferaw/body-comp-app`](https://github.com/AbelShiferaw/body-comp-app).

## Pages

- `/`: a scroll-driven 3D tour of the app's body (`src/components/tour/`, data in `src/lib/tour.ts`). It uses the app's own CC0 body model (`public/models/body.glb`, copied from `body-comp-app/packages/body_mapping/lib/assets/body.glb`), rendered with three.js. The camera flies close along the body: chest, arms, belly, Fat view, legs, then the Change view (a second sample person, two scans a year apart, shaped with the app's own scan-to-shape formula plus fitted waist and hip sizes) and the app's home screen in a phone frame, then the beta waitlist. Numbers are pinned to the body parts they belong to, weights are in pounds like the app, and every number is the app's sample data. Scrolling snaps to the nearest stop; light and dark follow the system setting. `/v2` and `/3d` redirect to `/`.

To refresh the phone screenshot, replace `public/screens/home-light.png` and `home-dark.png` (390×844 or larger). To refresh the body, copy the app's `body.glb` again.

- `/privacy`, `/terms`: **drafts for legal review**, shown with a draft banner and `noindex` until a lawyer signs off.

Light and dark mode follow the visitor's system setting, using the app's Direction A tokens (`src/app/globals.css`).

## Run it

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
```

Checks (CI runs all of them):

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

## Waitlist

The form posts to a Server Action (`src/app/actions.ts`) that validates input (`src/lib/waitlist-form.ts`) and posts it, with the **publishable** key and the visitor's IP, to the Supabase edge function `join-waitlist` (`src/lib/waitlist.ts`). That function checks the Cloudflare Turnstile token from the form, allows 5 signups per visitor per hour (1,000 in total), and writes through `join_waitlist()`, which only it may call. The `waitlist` table is closed to anon and signed-in users; duplicate emails are ignored so the form never reveals who has signed up. No secret keys live in this repo or in Vercel: the Turnstile secret is a Supabase edge-function secret.

The table, function and edge function live in the app repo (`supabase/`), since both share one Supabase project; `docs/security.md` there covers the Turnstile setup. With `NEXT_PUBLIC_TURNSTILE_SITE_KEY` unset the form shows no widget, and the edge function skips the check while its secret is unset. Read signups in the Supabase dashboard (Table editor → `waitlist`) or export as CSV.

Without `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY`, the form shows "The waitlist isn't open yet".

## Deploy on Vercel

1. In Vercel, **Add New → Project**, import `AbelShiferaw/body-comp-app-website`. Framework preset: Next.js (defaults are fine).
2. Set environment variables (Production and Preview):
   - `NEXT_PUBLIC_SITE_URL`: the production URL, e.g. `https://obsessed.app`
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: site key of the "Obsessed website" Turnstile widget (optional)
   - `NEXT_PUBLIC_CONTACT_EMAIL`: public contact address
   - `NEXT_PUBLIC_LEGAL_ENTITY`: company name for the footer and legal pages
   - `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`: from Supabase → Project settings → API keys
3. Apply the waitlist migration to the Supabase project (`supabase db push` from the app repo).
4. Add the domain under Project → Settings → Domains.
5. Turn on **Analytics** (Project → Analytics → Enable). The layout loads Vercel's cookie-free Web Analytics script on Vercel builds only (`site.webAnalytics`); it reports nothing until this is on. The Hobby plan includes it.

Vercel's Hobby plan is for non-commercial use only; move to **Pro** before launch.

## Before launch

- Lawyer review of `/privacy` and `/terms`; fill `[STATE]` and dispute terms; remove the draft banner and `noindex`.
- Sharper 3x simulator screenshot; official App Store / Google Play badges once the apps are listed.
- Check the tour on a real iPhone, Android phone and a slower laptop.
- Bot protection on the waitlist beyond the honeypot (e.g. Vercel BotID or Cloudflare Turnstile) if spam shows up.
- Final name, logo and domain.
