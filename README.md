# Confess Globe

A global, anonymous confessions board. No sign-up. Mobile-first, with English and Hinglish UI.

## Local development

```bash
npm install
env -u DATABASE_URL npm run dev
```

The app uses PGlite locally and Postgres when `DATABASE_URL` is set.

## Scripts

- `npm test` — posting filter, rate limits, reaction uniqueness, report auto-hide
- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Admin

`/admin` stays disabled until `ADMIN_PASSWORD` is set.
