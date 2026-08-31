import Link from "next/link";
import { notFound } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate, formatDateTime, formatMinutes, difficultyLabel, typeLabel } from "@/lib/format";
import Header from "../../components/Header";
import DbErrorNotice from "../../components/DbErrorNotice";
import AssignmentActions from "./AssignmentActions";
import CreateTaskButton from "./CreateTaskButton";
import type { WorkSession } from "@/lib/analysis-schema";
import type { Task } from "@prisma/client";

export const dynamic = "force-dynamic";

type AssignmentDetail = Prisma.AssignmentGetPayload<{
  include: { course: true; analysis: true; tasks: true };
}>;

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let assignment: AssignmentDetail | null;
  try {
    assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        course: true,
        analysis: true,
        tasks: { orderBy: { createdAt: "desc" } },
      },
    });
  } catch (error) {
    return (
      <div className="flex flex-1 flex-col">
        <Header />
        <DbErrorNotice error={error} />
      </div>
    );
  }

  if (!assignment) notFound();

  const parsedRequirements = assignment.analysis
    ? (assignment.analysis.requirements as unknown as {
        whatYouNeedToDo: string[];
        requirements: string[];
      })
    : null;
  const assumptions = assignment.analysis
    ? (assignment.analysis.assumptions as unknown as string[])
    : [];
  const workSessions = assignment.analysis
    ? (assignment.analysis.workSessions as unknown as WorkSession[])
    : [];

  return (
    <div className="flex flex-1 flex-col">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <Link href="/" className="text-sm text-slate-500 hover:text-indigo-600">
          ← Back to dashboard
        </Link>

        <div className="mt-3 mb-8">
          <p className="text-sm font-medium text-indigo-600">
            {assignment.course.courseCode} · {assignment.course.name}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            {assignment.name}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Due {formatDate(assignment.dueDate)}
            {assignment.pointsPossible > 0 &&
              ` · ${assignment.pointsPossible} points`}
          </p>
        </div>

        <section className="mb-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Description
          </h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {assignment.description}
          </p>
        </section>

        <div className="mb-8">
          <AssignmentActions
            assignmentId={assignment.id}
            hasAnalysis={!!assignment.analysis}
          />
        </div>

        {assignment.analysis && parsedRequirements && (
          <section className="mb-8 space-y-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                {typeLabel(assignment.analysis.assignmentType)}
              </span>
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                Difficulty: {difficultyLabel(assignment.analysis.difficulty)}
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {formatMinutes(assignment.analysis.estimatedMinutes)}
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                Confidence: {Math.round(assignment.analysis.confidence * 100)}%
              </span>
            </div>

            <div>
              <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Summary
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                {assignment.analysis.summary}
              </p>
            </div>

            <div>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                What You Need To Do
              </h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {parsedRequirements.whatYouNeedToDo.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            {parsedRequirements.requirements.length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Stated Requirements
                </h2>
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                  {parsedRequirements.requirements.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {assumptions.length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Assumptions the AI made
                </h2>
                <ul className="list-disc space-y-1 pl-5 text-sm text-amber-700">
                  {assumptions.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Recommended Start Date
              </h2>
              <p className="text-sm text-slate-700">
                {formatDate(assignment.analysis.recommendedStartDate)}
              </p>
            </div>

            {workSessions.length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Recommended Work Sessions
                </h2>
                <ul className="space-y-2">
                  {workSessions.map((session, i) => (
                    <li
                      key={i}
                      className="rounded-md border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-900">
                          {session.title}
                        </p>
                        <span className="text-xs text-slate-500">
                          {formatDate(session.recommendedDate)} ·{" "}
                          {formatMinutes(session.estimatedMinutes)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {session.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {assignment.analysis && (
          <section className="mb-8">
            <CreateTaskButton assignmentId={assignment.id} />
          </section>
        )}

        {assignment.tasks.length > 0 && (
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Tasks (mock)
            </h2>
            <ul className="space-y-2">
              {assignment.tasks.map((task: Task) => (
                <li
                  key={task.id}
                  className="rounded-md border border-slate-200 p-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-900">
                      {task.title}
                    </p>
                    <span className="text-xs text-slate-500">
                      Due {formatDateTime(task.dueDate)} ·{" "}
                      {formatMinutes(task.estimatedMinutes)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{task.notes}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
