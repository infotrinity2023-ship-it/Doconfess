# DoConfess

DoConfess is an anonymous confessions, gossip, and vent board. People can post without an account, react, comment, vote in polls, and play the solo Khel games. The public site is [https://doconfess.com](https://doconfess.com).

DoConfess ek anonymous confession aur gossip board hai. Account ki zaroorat nahi. Log post, reaction, comment, poll, aur Khel games use kar sakte hain.

## Tech stack

- Next.js 15 App Router, React 19, TypeScript
- Tailwind CSS 4
- Postgres in production (`pg`)
- PGlite for local development and tests (`@electric-sql/pglite`)
- SQL migrations in `migrations/`

## Run locally

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open `http://localhost:3000`. With `DATABASE_URL` unset, the app stores data in the local `.pglite/` folder.

Useful checks:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

`npm run build` runs `next build` and then `scripts/migrate.mjs`. Migrations run only when `DATABASE_URL` is set.

Local chalane ke liye `npm install` ke baad `env -u DATABASE_URL npm run dev` chalao. Database tab `.pglite/` mein rehta hai.

## Environment variables

Do not commit `.env` files or secret values. Set these by name only:

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes in production | Postgres connection string. If it is unset, local development uses PGlite. |
| `DATABASE_URL_UNPOOLED` | No | Direct Postgres URL used by migrations when the pooled URL cannot run them. |
| `ADMIN_PASSWORD` | Yes for `/admin` | Admin sign-in. `/admin` stays disabled until this is set. |
| `OPENAI_API_KEY` | No | Optional AI moderation. Local moderation still runs without it. |
| `GEMINI_API_KEY` | No | Optional AI moderation if OpenAI is not set. |
| `CURSOR_APP_ID` | Set by Grok Build | Present on the published app. A published runtime refuses to start without `DATABASE_URL`. |
| `CG_TEST` | Tests only | Set to `1` by the test suite. Do not set this in production. |
| `NODE_ENV` | Set by Next.js | `production` for `npm start`. |

Secrets sirf environment mein rakho. Repo mein `ADMIN_PASSWORD`, API keys, ya `.env` file mat daalo.

## Database and storage

Published DoConfess keeps posts, comments, reactions, polls, reports, moderation logs, Kalesh Court cases, juror profiles, and Khel plays in Postgres. The schema is created from `migrations/*.sql`.

There is no separate file store for user uploads. Images and game art ship in `public/`.

Local development writes PGlite files to `.pglite/`. That folder is gitignored.

### Export data

Production Postgres:

```bash
pg_dump "$DATABASE_URL" --no-owner --format=custom --file=doconfess.dump
```

Plain SQL:

```bash
pg_dump "$DATABASE_URL" --no-owner --file=doconfess.sql
```

Restore into another Postgres database:

```bash
pg_restore --no-owner --dbname="$DATABASE_URL" doconfess.dump
```

Local PGlite: stop the dev server, then copy the `.pglite/` directory.

This GitHub backup is source code only. It does not include live posts or the production database.

Data nikalne ke liye production par `pg_dump` chalao. Local copy ke liye server band karke `.pglite/` folder copy karo.

## How it is served now

- The app is published on Grok Build as `confess-globe`: [https://confess-globe.apps.grok.bot](https://confess-globe.apps.grok.bot).
- Grok Build sets `DATABASE_URL` for that app's Postgres database.
- [https://doconfess.com](https://doconfess.com) is served through Cloudflare. The owner's Cloudflare Worker `doconfess-proxy` fronts that domain and sends visitors to the published app.

Canonical links in the code use `https://doconfess.com`.

Abhi site Grok Build app `confess-globe` par chal rahi hai, aur `doconfess.com` Cloudflare Worker `doconfess-proxy` ke through serve hota hai.

## Cloudflare branch

Branch `cloudflare` ports this app to Cloudflare Workers and D1 so the site can keep running without Grok Build. See `CLOUDFLARE.md` for deploy, backup, and cutover steps. The live domain is not switched by that branch alone.

## Self-host elsewhere

1. Create a Postgres database.
2. Set `DATABASE_URL`, and `ADMIN_PASSWORD` if you want `/admin`.
3. Optionally set `OPENAI_API_KEY` or `GEMINI_API_KEY`.
4. Install, build, and start:

```bash
npm ci
npm run build
npm start
```

5. Put the Node server behind HTTPS. If the public domain is not `doconfess.com`, update `SITE_URL` in `src/lib/site.ts` so canonical links, the sitemap, and share cards match the new host.
6. Point DNS or a reverse proxy at the Node process. A Cloudflare Worker is optional.

`CURSOR_APP_ID` is only needed on Grok Build. On another host, set `DATABASE_URL` and run the production server.

Doosri jagah host karna ho to Postgres banao, `DATABASE_URL` set karo, `npm ci && npm run build && npm start` chalao, aur domain ko us server par point karo.
