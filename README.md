# StudyFlow

A minimal end-to-end slice: mock Canvas-style assignment → real AI analysis (OpenAI) → structured study plan → mock task creation.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- PostgreSQL via Prisma, using [Prisma Postgres](https://www.prisma.io/postgres) + Prisma Accelerate for connection pooling — installed via the Vercel "Prisma Postgres" integration
- OpenAI API for assignment analysis (structured JSON, validated with Zod)
- No auth — single hardcoded user

## Database setup (Prisma Postgres)

This app is set up to deploy straight to Vercel with the **Prisma Postgres** integration (Storage → Prisma → "Instant Serverless Postgres"). It gives you two different connection strings — the app is wired to use both correctly:

1. **`DATABASE_URL`** — the pooled/Accelerate connection string Vercel injects automatically (`prisma+postgres://accelerate.prisma-data.net/?api_key=...`). Used by the app at runtime, via the `@prisma/extension-accelerate` client extension in `lib/prisma.ts` — this is required for `prisma+postgres://` URLs, a plain `PrismaClient()` cannot use them.
2. **`DIRECT_URL`** — a plain `postgresql://...` connection string, used only by `prisma db push` / `prisma migrate`. Vercel's integration does **not** set this automatically — get it from the [Prisma Console](https://console.prisma.io) for this database, under **Connect → Direct connection**, and add it as an env var in both Vercel and your local `.env`.

Locally:
```bash
cp .env.example .env   # fill in DATABASE_URL, DIRECT_URL, OPENAI_API_KEY — see above, or `vercel env pull .env` for DATABASE_URL
npx prisma db push
npm run seed
```

(If you're using plain Vercel Postgres / Neon instead of Prisma Postgres, both `DATABASE_URL` and `DIRECT_URL` are ordinary `postgresql://` strings and you don't need the Accelerate extension — see the comments in `.env.example`.)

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
2. Add the Prisma Postgres integration (see above) — this sets `DATABASE_URL` for you.
3. Manually add `DIRECT_URL` in Project Settings → Environment Variables, using the direct connection string from the Prisma Console (see above) — the integration doesn't add this one itself.
4. Add `OPENAI_API_KEY` in Project Settings → Environment Variables.
5. Deploy. `npm install` triggers `postinstall` → `prisma generate`, so the Prisma Client is always in sync with `prisma/schema.prisma` at build time.
6. Run `npx prisma db push` once (locally, pointed at the production `DATABASE_URL`/`DIRECT_URL`) and `npm run seed` to populate the database — schema pushes and seeding aren't run automatically on deploy.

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
