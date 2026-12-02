# Kisha with God · Α to Ω

*Une application web gratuite pour vivre un programme chrétien de 31 jours en décembre, sur téléphone comme sur ordinateur.*

**Live:** [puremax-lab.github.io/kisha-with-god](https://puremax-lab.github.io/kisha-with-god/)

![Home page on a computer](docs/screenshots/desktop-home.jpg)

## The brief

Kisha runs a Christian December programme, *Alpha to Omega — 31 days of transformation with God*. She needed a free, simple place where participants could:

- read each day's Bible passage and questions,
- write their answers privately, at their own pace,
- keep a prayer journal, tick daily habits and write reviews,
- and where she alone could write and publish each day's content.

I built it end to end: specification review, three design proposals (she chose one), front end, database, authentication, admin space, emails, deployment and a participant guide.

## What a participant sees

| Day sheet (mobile) | Programme (mobile) |
|---|---|
| ![Day sheet on a phone](docs/screenshots/mobile-day.jpg) | ![Programme on a phone](docs/screenshots/mobile-programme.jpg) |

- **A day in five steps:** read, understand, examine, put into practice, pray and write. Answers save as you type.
- **Every day stays open:** start late or catch up whenever you want. The programme groups the 31 days by week; once signed in, each day shows its status.
- **Journal, habits and reviews:** a starting review with three personal goals, a review every Sunday and a final review on the 31st that shows those goals again.
- **Read first, sign up later:** visitors can read the whole programme. Writing needs a free account, and the app says so clearly instead of letting people type answers that would be lost.
- **Encouragement along the way:** finishing a day opens a short message with a verse and the progress (a different message for each of the 31 days). New journal pages, reviews and a full day of habits get one too, and a new account is welcomed. When the app is opened and today is not finished yet, a gentle reminder appears, once a day.
- **Installable:** it can be added to the home screen with its own icon (web app manifest, service worker) and opened offline.

![Day sheet on a computer](docs/screenshots/desktop-day.jpg)

## How it works

```
Phone (React)                         Supabase
┌───────────────────────┐             ┌──────────────────────────────┐
│ notebook in           │  per-item   │ carnet   (one row per item,  │
│ localStorage          │ ──────────► │           RLS: owner only)   │
│ (instant, offline)    │ ◄────────── │                              │
│                       │    sync     │ jours    (published days,    │
│ starter programme     │             │           written by Kisha)  │
│ (src/data)            │ ◄────────── │ admins   (no API access)     │
└───────────────────────┘  published  └──────────────────────────────┘
```

- **Local first.** The notebook always lives on the device, so the site is instant and works without network. With an account, it is copied to Supabase item by item (`reponses:3`, `journal:<id>`, `bilans:initial`…).
- **Sync rules** are a pure, tested function (`src/lib/sync.js`): the most recent version of an item wins, and an item deleted on one device is deleted on the others. Two devices can edit different days without overwriting each other.
- **Content:** the 31 days ship with the site (`src/data/programme.js`). A day that Kisha publishes from her admin space replaces the built-in version for everyone.
- **Admin space:** Kisha edits a day's title, passage, questions, action and prayer. She can save a draft, preview the page as participants will see it, publish it, or take it off the site.

## Security and privacy

- **Row Level Security** on every table (`supabase/schema.sql`, `supabase/admin.sql`): participants can only read and change their own rows. The admin cannot read anyone's notebook.
- **Admin rights** sit in a table with no API policy at all. The app only asks a `security definer` function, `est_admin()`, whether the current user is an admin.
- **Accounts:** email and password, PKCE flow. Email confirmation works with a 6-digit code typed in the app, or with a link that opens on any device (`token_hash` checked with `verifyOtp`), not only in the browser that signed up.
- **Your data stays yours:** export the whole notebook as JSON, or delete the account and every row with it (`supprimer_mon_compte()`).
- **No secrets in the repository:** only the public Supabase URL and publishable key are used, from GitHub Actions variables.

## Quality

- **79 automated tests** (Vitest and Testing Library): day sheets, visitor and member access, sync rules, email confirmation, admin publishing, reviews, habits, encouragement pop-ups and dates.
- **oxlint** on every push.
- **GitHub Actions** lints, tests and builds on every push and pull request, then deploys `main` to GitHub Pages.
- **Mobile:** every page checked for horizontal overflow from 320 to 430 px wide, as a visitor and signed in.
- **French typography:** a small helper adds the non-breaking spaces French needs before `? ! : ;` and inside « ».

## Performance

- **Light images:** the logo and illustrations are served as small WebP files (the logo went from 679 KB to 7.5 KB); the full-size originals stay in `design/`.
- **Code splitting:** the admin pages are loaded on demand, so participants never download them.
- **Service worker:** built files have a hash in their name and are served from the phone on repeat visits; pages are fetched from the network first, so updates show up right away.

## Stack

React 19 · Vite 8 · Supabase (Postgres, Auth, RLS) · Vitest · oxlint · GitHub Actions and Pages · Brevo for transactional emails.

No UI library: the design (cream, espresso and caramel, Cormorant Garamond and DM Sans) is written in plain CSS.

## Run it locally

```bash
npm ci
npm run dev          # works straight away, with the notebook kept on the device only
npx vitest run       # run the tests once
```

To turn on accounts and sync:

1. Create a Supabase project and run `supabase/schema.sql`, then `supabase/admin.sql`, in the SQL editor.
2. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.
3. Paste the email templates from `supabase/emails/` into the Supabase email templates (confirm sign-up and reset password).

## Project structure

```
src/
  pages/        one file per screen (day sheet, programme, journal, admin…)
  components/   layout, install card, quick guide, account invitation
  lib/          notebook store, sync, content, access rules, routing
  data/         the 31 days, reviews and suggested habits
  test/         Vitest suites
supabase/       SQL schema and policies, email templates
guide/          source of the participant guide PDF
```

## Credits

- Programme content written by Kisha.
- Logo and illustrations provided by Kisha for this project.
- Fonts: Cormorant Garamond, EB Garamond and DM Sans (Google Fonts, SIL Open Font License).
