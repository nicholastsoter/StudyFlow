import OpenAI from "openai";
import { analysisResultSchema, type AnalysisResult } from "./analysis-schema";

export type AnalyzeAssignmentInput = {
  courseName: string;
  assignmentName: string;
  description: string;
  dueDate: Date;
  pointsPossible: number;
};

export type AnalyzeAssignmentResult =
  | { success: true; data: AnalysisResult }
  | { success: false; error: string };

const SYSTEM_PROMPT = `You are an academic planning assistant for a college student productivity app called StudyFlow.
You will be given the raw text of a Canvas-style assignment. Your job is to analyze it and produce a structured study plan.

Rules:
- Base "requirements" and "whatYouNeedToDo" ONLY on facts stated in the assignment description. Do not invent requirements the text does not mention.
- If you need to infer something not explicitly stated (e.g. a typical page count, a typical citation style, how long a task like this usually takes), put that inference in "assumptions" instead of "requirements", and phrase it clearly as an assumption.
- "estimatedMinutes" is your best estimate of total focused work time needed, considering the assignment type, points possible, and description length/complexity.
- "recommendedStartDate" should give the student enough buffer before the due date to complete the estimated work without cramming.
- "workSessions" should break the total estimated time into a small number of concrete, schedulable sessions (e.g. 2-4 sessions), each with its own recommended date on or before the due date.
- "confidence" (0-1) should reflect how much the description tells you versus how much you had to assume.
- Respond with STRICT JSON only, matching the required schema exactly. No markdown, no prose outside the JSON.`;

function buildUserPrompt(input: AnalyzeAssignmentInput): string {
  return JSON.stringify({
    course: input.courseName,
    assignmentName: input.assignmentName,
    description: input.description,
    dueDate: input.dueDate.toISOString(),
    pointsPossible: input.pointsPossible,
    todayDate: new Date().toISOString(),
  });
}

const JSON_SCHEMA_HINT = `{
  "summary": string,
  "whatYouNeedToDo": string[],
  "assignmentType": "reading"|"writing"|"problem_set"|"quiz"|"exam"|"project"|"coding"|"discussion"|"lab"|"presentation"|"research"|"other",
  "difficulty": number (1-5),
  "estimatedMinutes": number,
  "confidence": number (0-1),
  "assumptions": string[],
  "recommendedStartDate": string (ISO date),
  "workSessions": [{ "title": string, "description": string, "estimatedMinutes": number, "recommendedDate": string (ISO date) }],
  "requirements": string[]
}`;

export async function analyzeAssignment(
  input: AnalyzeAssignmentInput
): Promise<AnalyzeAssignmentResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      success: false,
      error:
        "OPENAI_API_KEY is not set. Add it to your .env file to enable AI analysis.",
    };
  }

  const client = new OpenAI({ apiKey });

  let raw: string | null | undefined;
  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.3,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "system",
          content: `Respond with JSON matching exactly this shape:\n${JSON_SCHEMA_HINT}`,
        },
        { role: "user", content: buildUserPrompt(input) },
      ],
    });

    raw = completion.choices[0]?.message?.content;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      success: false,
      error: `OpenAI API request failed: ${message}`,
    };
  }

  if (!raw) {
    return { success: false, error: "OpenAI returned an empty response." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      success: false,
      error: "OpenAI response was not valid JSON.",
    };
  }

  const result = analysisResultSchema.safeParse(parsed);
  if (!result.success) {
    return {
      success: false,
      error: `AI response did not match the expected schema: ${result.error.message}`,
    };
  }

  return { success: true, data: result.data };
}
