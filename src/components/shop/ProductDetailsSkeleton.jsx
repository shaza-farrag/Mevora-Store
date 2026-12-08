export default function ProductDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-10">
      {/* Top 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Left: Gallery Skeleton */}
        <div className="space-y-4">
          <div className="aspect-square w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 flex items-center justify-center">
            <div className="w-full h-full bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>
          <div className="flex items-center gap-3">
            {[...Array(3)].map((_, idx) => (
              <div
                key={idx}
                className="w-20 h-20 rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800"
              />
            ))}
          </div>
        </div>

        {/* Right: Info Skeleton */}
        <div className="space-y-5 pt-2">
          <div className="h-6 w-24 bg-indigo-100 dark:bg-indigo-950/60 rounded-full" />
          <div className="h-9 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {[...Array(5)].map((_, idx) => (
                <div
                  key={idx}
                  className="w-4 h-4 bg-slate-200 dark:bg-slate-800 rounded"
                />
              ))}
            </div>
            <div className="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded-full" />
          </div>
          <div className="flex items-baseline gap-3">
            <div className="h-8 w-28 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="h-5 w-16 bg-slate-100 dark:bg-slate-800/60 rounded" />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <div className="h-11 w-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-11 flex-1 bg-indigo-200 dark:bg-indigo-950/60 rounded-xl" />
            <div className="h-11 w-11 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>

          <div className="space-y-2 pt-3">
            <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
      </div>

      {/* Tabs Skeleton */}
      <div className="space-y-5 pt-4">
        <div className="flex gap-6 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
        </div>
        <div className="space-y-2.5">
          <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-4 w-4/5 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
        </div>
      </div>
    </div>
  );
}