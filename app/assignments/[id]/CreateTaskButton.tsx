"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateTaskButton({
  assignmentId,
}: {
  assignmentId: string;
}) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch(`/api/assignments/${assignmentId}/create-task`, {
        method: "POST",
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "Could not create task.");
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong creating the task.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <button
        onClick={handleCreate}
        disabled={creating}
        className="inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {creating ? "Creating…" : "Create Task (mock)"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
