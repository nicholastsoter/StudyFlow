import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const assignment = await prisma.assignment.findUnique({
    where: { id },
    include: { analysis: true },
  });

  if (!assignment) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  const task = await prisma.task.create({
    data: {
      assignmentId: assignment.id,
      title: assignment.name,
      notes: assignment.analysis?.summary ?? assignment.description,
      dueDate: assignment.dueDate,
      estimatedMinutes: assignment.analysis?.estimatedMinutes ?? 60,
    },
  });

  return NextResponse.json({ task });
}
