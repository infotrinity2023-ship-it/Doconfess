# DoConfess

A global, anonymous confessions board. No sign-up. Mobile-first, with English and Hinglish UI.

## Local development

```bash
npm install
env -u DATABASE_URL npm run dev
```

The app uses PGlite locally and Postgres when `DATABASE_URL` is set.

## Scripts

- `npm test` — posting filter, moderation, 10,000-word stories, rate limits, reaction uniqueness, report auto-hide
- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Admin

`/admin` stays disabled until `ADMIN_PASSWORD` is set.

Local moderation always runs. If `OPENAI_API_KEY` or `GEMINI_API_KEY` is set, posts are also checked with the AI classifier.
