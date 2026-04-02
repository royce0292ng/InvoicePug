"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <span className="text-5xl mb-4">🐾</span>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h2>
      <p className="text-sm text-gray-500 mb-1 max-w-sm">
        Pugsley ran into a problem loading this page.
      </p>
      {error.message && (
        <p className="text-xs text-gray-400 font-mono mb-6 max-w-sm truncate">{error.message}</p>
      )}
      <Button onClick={reset} variant="secondary">
        Try again
      </Button>
    </div>
  );
}
