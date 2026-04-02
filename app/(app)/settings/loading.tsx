function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-gray-200 rounded animate-pulse ${className}`} />;
}

function CardSkeleton({ rows }: { rows: number }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="p-6 space-y-4">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SettingsLoading() {
  return (
    <div>
      <div className="mb-6">
        <Skeleton className="h-8 w-24 mb-1" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="space-y-6">
        <CardSkeleton rows={4} />
        <CardSkeleton rows={2} />
        <CardSkeleton rows={3} />
      </div>
    </div>
  );
}
