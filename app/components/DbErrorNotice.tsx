export default function DbErrorNotice({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : String(error);

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-10">
      <div className="rounded-lg border border-red-200 bg-red-50 p-5">
        <h1 className="text-lg font-semibold text-red-900">
          Couldn&apos;t load data from the database
        </h1>
        <p className="mt-2 text-sm text-red-800">
          This usually means one of: the database connection string is
          wrong, the schema hasn&apos;t been pushed yet (
          <code className="rounded bg-red-100 px-1 py-0.5">
            npx prisma db push
          </code>
          ), or the tables are empty (
          <code className="rounded bg-red-100 px-1 py-0.5">
            npm run seed
          </code>
          ).
        </p>
        <pre className="mt-4 overflow-x-auto rounded bg-red-100 p-3 text-xs text-red-900">
          {message}
        </pre>
      </div>
    </div>
  );
}
