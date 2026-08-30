import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight text-slate-900">
          StudyFlow
        </Link>
        <span className="text-sm text-slate-500">Demo Student</span>
      </div>
    </header>
  );
}
