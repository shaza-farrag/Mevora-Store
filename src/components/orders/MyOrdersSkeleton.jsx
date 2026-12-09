export default function MyOrdersSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      {[...Array(4)].map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center"
        >
          {/* Left: Thumbnails + Details */}
          <div className="flex items-start gap-4 sm:items-center">
            <div className="flex -space-x-2">
              {[...Array(2)].map((__, tIdx) => (
                <div
                  key={tIdx}
                  className="h-12 w-12 shrink-0 rounded-xl border-2 border-white bg-slate-200 dark:border-slate-900 dark:bg-slate-800"
                />
              ))}
            </div>

            <div className="space-y-2">
              <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="flex items-center gap-2">
                <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-14 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-3 w-48 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          </div>

          {/* Right: Price & Badge */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 sm:flex-col sm:items-end sm:border-none sm:pt-0">
            <div className="h-5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-1.5 h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}