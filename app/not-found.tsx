import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 bg-gray-50">
      <span className="text-6xl mb-4">🐾</span>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Page not found</h1>
      <p className="text-sm text-gray-500 mb-8 max-w-xs">
        Pugsley sniffed everywhere but couldn&apos;t find that page.
      </p>
      <Link
        href="/dashboard"
        className="inline-flex items-center rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-600 transition-colors"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
