# StudyFlow

A minimal end-to-end slice: mock Canvas-style assignment → real AI analysis (OpenAI) → structured study plan → mock task creation.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- PostgreSQL via Prisma (Vercel Postgres / Neon recommended — see below)
- OpenAI API for assignment analysis (structured JSON, validated with Zod)
- No auth — single hardcoded user

## Database setup (Vercel Postgres / Neon)

This app is set up to deploy straight to Vercel with a Postgres database:

1. In your Vercel project, go to **Storage → Create Database → Postgres** (backed by Neon). This provisions the DB and injects connection env vars into your project automatically.
2. Locally, copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` — the pooled connection string (Vercel names this `POSTGRES_PRISMA_URL`).
   - `DIRECT_URL` — the direct/non-pooled connection string (Vercel names this `POSTGRES_URL_NON_POOLING`). Used by Prisma migrations only.
   - `OPENAI_API_KEY` — your OpenAI key.
   You can pull these directly with the Vercel CLI: `vercel env pull .env`.
3. Push the schema and seed data (works the same locally and against the hosted DB, since both point at the same Postgres instance):
   ```bash
   npx prisma db push
   npm run seed
   ```

No local database server to install — you're developing directly against the same hosted Postgres instance Vercel will use in production, so there's nothing that behaves differently at deploy time.

## Getting Started

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL, DIRECT_URL, OPENAI_API_KEY — see above
npx prisma db push     # syncs the schema to your Postgres database
npm run seed             # seeds 4 courses / 8 assignments
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

1. Import the GitHub repo into Vercel.
2. Add the Postgres storage integration (see above) — this sets `DATABASE_URL`/`DIRECT_URL` (or the `POSTGRES_*` equivalents) for you.
3. Add `OPENAI_API_KEY` in Project Settings → Environment Variables.
4. Deploy. `npm install` triggers `postinstall` → `prisma generate`, so the Prisma Client is always in sync with `prisma/schema.prisma` at build time.
5. Run `npx prisma db push` once (locally, pointed at the production `DATABASE_URL`/`DIRECT_URL`, or via a Vercel deploy hook) and `npm run seed` to populate the database — schema pushes and seeding aren't run automatically on deploy.

## What's mocked vs real

- **Real**: AI analysis of assignments via the OpenAI API, validated against a Zod schema.
- **Mocked**: Canvas data (seeded directly into the database, no Canvas API calls), Google Tasks (a `Task` row is created in the database only, no Google API call), and the current user (hardcoded, no login).

## Data model

`Course` → `Assignment` → `AIAnalysis` (one-to-one) and `Task` (one-to-many mock tasks), defined in `prisma/schema.prisma`. `AIAnalysis.requirements`, `.assumptions`, and `.workSessions` are native Postgres `Json` columns.

## Key files

- `lib/analyze-assignment.ts` — calls OpenAI, validates the response against `lib/analysis-schema.ts` (Zod), returns a typed success/error result.
- `app/api/assignments/[id]/analyze/route.ts` — runs analysis and upserts the `AIAnalysis` row.
- `app/api/assignments/[id]/create-task/route.ts` — creates a mock `Task` row.
- `app/page.tsx` — dashboard listing all assignments and their analysis status.
- `app/assignments/[id]/page.tsx` — assignment detail, analysis results, and mock task list.
