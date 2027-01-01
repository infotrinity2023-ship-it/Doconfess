# Move DoConfess to Cloudflare

This branch runs DoConfess on Cloudflare Workers and D1. The live site is unchanged until a later cutover.

Live today:

- App: Grok Build `confess-globe`
- Domain: `https://doconfess.com` through the Cloudflare Worker `doconfess-proxy`
- Do not edit `doconfess-proxy` during this setup

## D1 database

The D1 database `doconfess` is already created. `wrangler.jsonc` uses database ID `5fe554fa-9087-473c-974c-f9039eaaca48`.

If a deploy says that database ID was not found, copy the ID again from the D1 dashboard. The current value was read from a photo.

## Owner deploy from the Cloudflare dashboard

Use Chrome. These steps publish a test Worker only. They do not change `doconfess.com`.

1. Open [https://dash.cloudflare.com](https://dash.cloudflare.com) and sign in.
2. Open **Workers & Pages → Create → Import a repository**.
3. Connect GitHub and choose `infotrinity2023-ship-it/doconfess`.
4. Enter these settings exactly:

| Setting | Value |
| --- | --- |
| Worker name | `doconfess` |
| Production branch | `cloudflare` |
| Root directory | leave empty |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |
| Non-production / preview deploy command | `npx opennextjs-cloudflare upload` |
| Build variable `NODE_VERSION` | `22` |

The repository also contains `.nvmrc` with `22`. Leave the other build variables empty. Do not put `ADMIN_PASSWORD` in the build settings.

5. Save and deploy.
6. After the Worker exists, open **Settings → Variables and Secrets**.
7. Add runtime secret `ADMIN_PASSWORD` with the same admin password used today.
8. Optional runtime secrets: `OPENAI_API_KEY` or `GEMINI_API_KEY`.
9. Open the Worker `workers.dev` URL and check `/`, `/court`, `/khel`, and `/admin`.

Do not use the default deploy command `npx wrangler deploy`. This app must be built with OpenNext first.

## D1 migrations

Workers Builds does not apply D1 migrations during deploy. `npx wrangler deploy` and `npx opennextjs-cloudflare deploy` also do not apply them.

This Worker creates the tables and seed posts on the first visit to the `workers.dev` URL. No separate migration command is required for the dashboard deploy.

Do not add `npx wrangler d1 migrations apply doconfess --remote` to the deploy command unless the Workers Builds API token also has **Account → D1 → Edit**. The token Cloudflare creates for Workers Builds does not include that permission by default, so that command would fail the deploy.

Live posts are not copied by the first visit. They still need the later backup import.

## If you want the agent to deploy the test Worker

Create a user API token at **My Profile → API Tokens → Create Token → Custom token**.

Account permissions, account `e503a719b2e2b2d6133aa3026544ef74` only:

- Account → Workers Scripts → Edit
- Account → D1 → Edit
- Account → Workers AI → Edit
- Account → Account Settings → Read
- User → User Details → Read

Do not add zone route permissions for this test deploy. Save the token as a secret named `CLOUDFLARE_API_TOKEN`. Do not paste it into chat.

## Data migration

The live Grok app does not have an export endpoint yet. That change was not published, because Auto-Publish is on and the live site must stay untouched.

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
