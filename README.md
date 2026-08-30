# StudyFlow

A minimal end-to-end slice: mock Canvas-style assignment → real AI analysis (OpenAI) → structured study plan → mock task creation.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- SQLite via Prisma
- OpenAI API for assignment analysis (structured JSON, validated with Zod)
- No auth — single hardcoded user

## Getting Started

```bash
npm install
cp .env.example .env   # then fill in OPENAI_API_KEY
npx prisma db push     # creates prisma/dev.db from the schema
npm run seed            # seeds 4 courses / 8 assignments
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What's mocked vs real

- **Real**: AI analysis of assignments via the OpenAI API, validated against a Zod schema.
- **Mocked**: Canvas data (seeded directly into SQLite, no Canvas API calls), Google Tasks (a `Task` row is created in the local database only, no Google API call), and the current user (hardcoded, no login).

## Data model

`Course` → `Assignment` → `AIAnalysis` (one-to-one) and `Task` (one-to-many mock tasks), defined in `prisma/schema.prisma`.

## Key files

- `lib/analyze-assignment.ts` — calls OpenAI, validates the response against `lib/analysis-schema.ts` (Zod), returns a typed success/error result.
- `app/api/assignments/[id]/analyze/route.ts` — runs analysis and upserts the `AIAnalysis` row.
- `app/api/assignments/[id]/create-task/route.ts` — creates a mock `Task` row.
- `app/page.tsx` — dashboard listing all assignments and their analysis status.
- `app/assignments/[id]/page.tsx` — assignment detail, analysis results, and mock task list.
