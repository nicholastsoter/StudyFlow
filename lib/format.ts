export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `About ${minutes} minutes`;
  const hours = minutes / 60;
  const rounded = Math.round(hours * 10) / 10;
  const label = rounded === 1 ? "hour" : "hours";
  return `About ${rounded} ${label}`;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const difficultyLabels: Record<number, string> = {
  1: "Very Easy",
  2: "Easy",
  3: "Moderate",
  4: "Hard",
  5: "Very Hard",
};

export function difficultyLabel(difficulty: number): string {
  return difficultyLabels[difficulty] ?? `Level ${difficulty}`;
}

const typeLabels: Record<string, string> = {
  reading: "Reading",
  writing: "Writing",
  problem_set: "Problem Set",
  quiz: "Quiz",
  exam: "Exam",
  project: "Project",
  coding: "Coding",
  discussion: "Discussion",
  lab: "Lab",
  presentation: "Presentation",
  research: "Research",
  other: "Other",
};

export function typeLabel(type: string): string {
  return typeLabels[type] ?? type;
}
