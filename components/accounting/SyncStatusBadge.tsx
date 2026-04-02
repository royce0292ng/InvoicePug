const CONFIG: Record<string, { label: string; className: string }> = {
  synced: { label: "Synced", className: "bg-green-100 text-green-700" },
  pending: { label: "Syncing…", className: "bg-yellow-100 text-yellow-700" },
  error: { label: "Sync Error", className: "bg-red-100 text-red-700" },
  none: { label: "Not Synced", className: "bg-gray-100 text-gray-500" },
};

export function SyncStatusBadge({ status }: { status: string }) {
  const { label, className } = CONFIG[status] ?? CONFIG.none;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
