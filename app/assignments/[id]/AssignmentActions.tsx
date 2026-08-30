"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AssignmentActions({
  assignmentId,
  hasAnalysis,
}: {
  assignmentId: string;
  hasAnalysis: boolean;
}) {
  const router = useRouter();
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch(`/api/assignments/${assignmentId}/analyze`, {
        method: "POST",
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "Analysis failed.");
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong while contacting the AI service.");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div>
      <button
        onClick={handleAnalyze}
        disabled={analyzing}
        className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {analyzing
          ? "Analyzing…"
          : hasAnalysis
          ? "Re-analyze with AI"
          : "Analyze with AI"}
      </button>
      {error && (
        <p className="mt-2 max-w-lg text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
