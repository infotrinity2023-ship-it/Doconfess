# Move DoConfess to Cloudflare

This branch runs DoConfess on Cloudflare Workers and D1. The live site is unchanged until a later cutover.

Live today:

- App: Grok Build `confess-globe`
- Domain: `https://doconfess.com` through the Cloudflare Worker `doconfess-proxy`
- Do not edit `doconfess-proxy` during Phase 1

## What changed on this branch

- Next.js is built with OpenNext for Cloudflare Workers
- Postgres is replaced at runtime by Cloudflare D1
- SQLite migrations live in `migrations/d1/`
- A Cron Trigger records the 9 PM IST Kalesh verdict and re-runs moderation
- `/admin` can download a full JSON backup and import one
- Local moderation still runs. Optional AI moderation can use `OPENAI_API_KEY`, `GEMINI_API_KEY`, or the Workers AI binding

## Owner deploy from an Android phone

Use Chrome. These steps publish a test Worker only. They do not change `doconfess.com`.

1. Open [https://dash.cloudflare.com](https://dash.cloudflare.com) and sign in to the account that already has `doconfess.com`.
2. Open **Storage & databases → D1 → Create database**.
3. Name it `doconfess` and create it.
4. Copy the **Database ID**.
5. Open the GitHub file `wrangler.jsonc` on branch `cloudflare`.
6. Replace `00000000-0000-4000-8000-000000000000` with that Database ID and commit the change on `cloudflare`.
7. In Cloudflare, open **Workers & Pages → Create → Import a repository**.
8. Connect GitHub and choose `infotrinity2023-ship-it/doconfess`.
9. Set the production branch to `cloudflare`.
10. Worker name must be `doconfess`.
11. Build command: `npx opennextjs-cloudflare build`
12. Deploy command: `npx opennextjs-cloudflare deploy`
13. Save and deploy.
14. Open the new Worker → **Settings → Variables and Secrets**.
15. Add secret `ADMIN_PASSWORD` with the same admin password used today.
16. Optional: add `OPENAI_API_KEY` or `GEMINI_API_KEY` if those keys are already used.
17. Open the Worker `workers.dev` URL and check the home feed, `/court`, `/khel`, and `/admin`.

The Worker creates the D1 tables and seed posts on the first visit. Live posts are not copied yet.

## If you want the agent to deploy the test Worker

Create a user API token at **My Profile → API Tokens → Create Token → Custom token**.

Account permissions, account `e503a719b2e2b2d6133aa3026544ef74` only:

- Account → Workers Scripts → Edit
- Account → D1 → Edit
- Account → Workers AI → Edit
- Account → Account Settings → Read
- User → User Details → Read

Do not add zone route permissions for Phase 1. Save the token as a secret named `CLOUDFLARE_API_TOKEN`. Do not paste it into chat.

## Data migration

The live Grok app does not have an export endpoint yet. Phase 1 did not publish that change, because Auto-Publish is on and the live site must stay untouched.

Before cutover, publish one additive admin route on the current Grok app: `GET /api/admin/export`, protected by the existing admin cookie. Then, on the Cloudflare Worker:

1. Sign in at `/admin`
2. Either download the Grok backup and upload it, or use **Pull from source site** with `https://confess-globe.apps.grok.bot` and the admin password

The backup includes devices, posts, comments, reactions, reports, polls, Kalesh cases, votes, predictions, juror XP, and Khel plays.

## Cutover with rollback

1. Keep `doconfess-proxy` serving `doconfess.com`.
2. Test the new Worker on its `workers.dev` URL.
3. Import the live backup and check posts, comments, polls, court votes, XP, admin, and games.
4. In Cloudflare, remove or disable the `doconfess-proxy` route `*doconfess.com/*`.
5. Add the same route to the new `doconfess` Worker.
6. If anything looks wrong, remove the new route and put `*doconfess.com/*` back on `doconfess-proxy`.

DNS stays on Cloudflare the whole time, so visitors keep using `doconfess.com`.

## Cost

The target is the free plan already on this account:

- Workers Free: 100,000 requests/day, 10 ms CPU per request
- D1 Free: 500 MB database, 5 GB account storage
- Cron Triggers: included, under the free limit of 5
- Workers AI: 10,000 Neurons/day free, then it needs Workers Paid
- No R2 bucket is required

Next.js server rendering can use more than 10 ms CPU. If the `workers.dev` test shows `Worker exceeded resource limits`, turn on Workers Paid at $5/month and redeploy. That is the only likely paid Cloudflare item.

OpenAI or Gemini keys stay optional and are billed by those providers, same as today.
