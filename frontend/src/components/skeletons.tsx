export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="flex items-center justify-between">
        <div className="h-4 w-16 rounded bg-zinc-800" />
        <div className="h-5 w-12 rounded bg-zinc-800" />
      </div>
      <div className="mt-3 h-8 w-28 rounded bg-zinc-800" />
      <div className="mt-3 h-4 w-full rounded bg-zinc-800" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800">
      <div className="border-b border-zinc-800 bg-zinc-900/50 px-4 py-3">
        <div className="flex gap-8">
          <div className="h-4 w-16 rounded bg-zinc-800" />
          <div className="h-4 w-24 rounded bg-zinc-800" />
          <div className="h-4 w-20 rounded bg-zinc-800" />
          <div className="h-4 w-16 rounded bg-zinc-800" />
        </div>
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={`skeleton-row-${String(i)}`}
          className="animate-pulse border-b border-zinc-800/50 px-4 py-3"
        >
          <div className="flex gap-8">
            <div className="h-4 w-16 rounded bg-zinc-800" />
            <div className="h-4 w-24 rounded bg-zinc-800" />
            <div className="h-4 w-20 rounded bg-zinc-800" />
            <div className="h-4 w-16 rounded bg-zinc-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/50">
      <div className="flex h-96 items-center justify-center">
        <div className="h-4 w-24 rounded bg-zinc-800" />
      </div>
    </div>
  );
}
