import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { analyzeAssignment } from "@/lib/analyze-assignment";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const assignment = await prisma.assignment.findUnique({
    where: { id },
    include: { course: true },
  });

  if (!assignment) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  const result = await analyzeAssignment({
    courseName: assignment.course.name,
    assignmentName: assignment.name,
    description: assignment.description,
    dueDate: assignment.dueDate,
    pointsPossible: assignment.pointsPossible,
  });

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }

  const data = result.data;

  const requirements = {
    whatYouNeedToDo: data.whatYouNeedToDo,
    requirements: data.requirements,
  };

  const analysisFields = {
    summary: data.summary,
    requirements,
    estimatedMinutes: data.estimatedMinutes,
    difficulty: data.difficulty,
    assignmentType: data.assignmentType,
    confidence: data.confidence,
    assumptions: data.assumptions,
    recommendedStartDate: new Date(data.recommendedStartDate),
    workSessions: data.workSessions,
  };

  const analysis = await prisma.aIAnalysis.upsert({
    where: { assignmentId: assignment.id },
    create: { assignmentId: assignment.id, ...analysisFields },
    update: analysisFields,
  });

  return NextResponse.json({ analysis });
}
