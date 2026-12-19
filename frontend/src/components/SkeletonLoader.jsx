export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111218]/90 p-5"
        >
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-24 animate-pulse rounded-md bg-white/[0.06]" />
            <div className="h-8 w-8 animate-pulse rounded-xl bg-white/[0.06]" />
          </div>
          <div className="mt-4 h-8 w-16 animate-pulse rounded-lg bg-white/[0.08]" />
          <div className="mt-3 h-2.5 w-32 animate-pulse rounded-md bg-white/[0.05]" />
        </div>
      ))}
    </div>
  );
}

export function TaskListSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#111218]/80 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 h-5 w-5 shrink-0 animate-pulse rounded-md bg-white/[0.07]" />
            <div className="space-y-2">
              <div className="h-4 w-48 animate-pulse rounded-md bg-white/[0.08] sm:w-64" />
              <div className="h-3 w-64 animate-pulse rounded-md bg-white/[0.05] sm:w-96" />
              <div className="flex items-center gap-2 pt-1">
                <div className="h-5 w-20 animate-pulse rounded-full bg-white/[0.06]" />
                <div className="h-3 w-24 animate-pulse rounded-md bg-white/[0.04]" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-8 w-8 animate-pulse rounded-lg bg-white/[0.06]" />
          </div>
        </div>
      ))}
    </div>
  );
}

