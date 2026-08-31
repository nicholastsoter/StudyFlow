import Link from "next/link";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import Header from "./components/Header";
import DbErrorNotice from "./components/DbErrorNotice";

export const dynamic = "force-dynamic";

type AssignmentRow = Prisma.AssignmentGetPayload<{
  include: { course: true; analysis: true };
}>;

export default async function DashboardPage() {
  let assignments: AssignmentRow[];
  try {
    assignments = await prisma.assignment.findMany({
      include: { course: true, analysis: true },
      orderBy: { dueDate: "asc" },
    });
  } catch (error) {
    return (
      <div className="flex flex-1 flex-col">
        <Header />
        <DbErrorNotice error={error} />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <div className="mb-6 flex items-baseline justify-between">
          <h1 className="text-2xl font-semibold text-slate-900">Assignments</h1>
          <span className="text-sm text-slate-500">
            {assignments.length} total
          </span>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Course</th>
                <th className="px-4 py-3 font-medium">Assignment</th>
                <th className="px-4 py-3 font-medium">Due</th>
                <th className="px-4 py-3 font-medium">AI Analysis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.map((assignment: AssignmentRow) => (
                <tr key={assignment.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 align-top text-slate-600">
                    {assignment.course.courseCode}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <Link
                      href={`/assignments/${assignment.id}`}
                      className="font-medium text-slate-900 hover:text-indigo-600 hover:underline"
                    >
                      {assignment.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 align-top text-slate-600">
                    {formatDate(assignment.dueDate)}
                  </td>
                  <td className="px-4 py-3 align-top">
                    {assignment.analysis ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        Analyzed
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        Not analyzed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
