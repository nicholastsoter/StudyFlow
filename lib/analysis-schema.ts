import { z } from "zod";

export const assignmentTypeEnum = z.enum([
  "reading",
  "writing",
  "problem_set",
  "quiz",
  "exam",
  "project",
  "coding",
  "discussion",
  "lab",
  "presentation",
  "research",
  "other",
]);

export const workSessionSchema = z.object({
  title: z.string(),
  description: z.string(),
  estimatedMinutes: z.number(),
  recommendedDate: z.string(),
});

export const analysisResultSchema = z.object({
  summary: z.string(),
  whatYouNeedToDo: z.array(z.string()),
  assignmentType: assignmentTypeEnum,
  difficulty: z.number().min(1).max(5),
  estimatedMinutes: z.number().positive(),
  confidence: z.number().min(0).max(1),
  assumptions: z.array(z.string()),
  recommendedStartDate: z.string(),
  workSessions: z.array(workSessionSchema),
  requirements: z.array(z.string()),
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;
export type WorkSession = z.infer<typeof workSessionSchema>;
