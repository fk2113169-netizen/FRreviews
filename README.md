<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-on-dark.svg">
    <img src="public/brand/logo.svg" alt="FRreviews" width="420">
  </picture>
</p>

<p align="center">
  Counter stands and cards that take customers to a shop's Google review page when they hold their phone to them.
</p>

<p align="center">
  <a href="https://frreviews.vercel.app">frreviews.vercel.app</a>
</p>

![FRreviews: get Google reviews while customers are at your counter](src/app/opengraph-image.png)

## What it does

- **Homepage** (`/`): explains the product, shows the kits and the monthly plan, and takes orders.
- **Orders page** (`/admin`): where FRreviews sees orders and marks them confirmed, sent and delivered. `npm run admin:password` makes its password.
- **Tap page** (`/r/[code]`): opens when someone taps a stand. Everyone gets the same two choices, review on Google or message the owner, whatever they thought of their visit. Unknown codes show a "not set up yet" page. Try [the demo](https://frreviews.vercel.app/r/demo).
- **Stamp card** (`/card/[code]`): opens only from a shop's own stamp card stand. Stamps are for purchases and are kept apart from reviews.
- **Staff window** (`/staff`): opened with the shop's staff link, then each person's 4-number PIN. Staff scan a card and add stamps.
- **Owner portal** (`/owner`): opened with the owner's link and password. Owners manage staff, see stamps per person per day, and read private messages.
- **Loyalty demo** (`/demo/loyalty`): the same idea with sample data, for sales visits.
- **Reply page** (`/replies`): a private, password-protected page that drafts replies to Google reviews in English, Urdu or Roman Urdu. A person checks every reply, and nothing is posted to Google automatically.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open <http://localhost:3000>.

## Settings

Everything is optional for the homepage. Put these in `.env.local`, or in the Vercel project's environment variables. Never commit real values.

| Name | Used for |
|---|---|
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Number shop owners use to reach FRreviews |
| `REPLIES_PASSWORD` | Unlocks `/replies`, at least 12 characters |
| `GEMINI_API_KEY` | Drafting review replies |
| `GEMINI_MODEL` | Optional, to use a different Gemini model |
| `DATABASE_URL` | The limited Neon Postgres login the site uses. Server only |
| `DATABASE_ADMIN_URL` | The owner login, for the setup commands. Keep it on your computer, never on Vercel |
| `PIN_SECRET` | Mixed into staff PINs, 32 characters or more |
| `INGEST_API_KEY` | Optional. Lets another system call `/api/v1` |

Without `DATABASE_URL`, only the demo stand works.

## Database

```bash
npm run db:migrate   # updates tables, then the site login's permissions
npm run shop:add -- --name "Shop name" --google "https://g.page/r/.../review" --phone 03001234567 --stands 2
```

The second command adds a shop. Then, if needed:

```bash
npm run shop:loyalty -- --name "Shop name" --reward "Free chai" --stamps 10 --stands 1
npm run shop:link -- --name "Shop name"
```

`shop:loyalty` turns on stamp cards. `shop:link` replaces an owner's link and password. Links and passwords are written to the `private` folder, which Git ignores.

All of these use the test database in `.env.development.local`. Put `live:` in front, as in `npm run live:shop:add`, to use the live database in `.env.live.local`.

## Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Logo

The logo files are in [`public/brand`](public/brand): full logo and symbol, each for light backgrounds, dark backgrounds and one-colour printing.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Zod and Neon Postgres. Hosted on Vercel.
