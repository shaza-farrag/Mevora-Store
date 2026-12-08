export default function ShopSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      {/* Search Bar Skeleton */}
      <div className="h-12 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 flex items-center gap-3">
        <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
      </div>

      {/* Main Content Layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar Filters Skeleton */}
        <aside className="w-full lg:w-60 shrink-0 space-y-6 bg-white dark:bg-slate-900 lg:bg-transparent lg:dark:bg-transparent p-4 lg:p-0 rounded-2xl border lg:border-none border-slate-200 dark:border-slate-800">
          {/* Category */}
          <div className="space-y-3">
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="space-y-2.5">
              {[...Array(4)].map((_, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3.5 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-3">
            <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="grid grid-cols-2 gap-2.5">
              <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            </div>
          </div>

          {/* Sort By */}
          <div className="space-y-3">
            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>

          {/* Clear Button */}
          <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </aside>

        {/* Product Grid Skeleton */}
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              {/* Image Placeholder */}
              <div className="aspect-square bg-slate-200 dark:bg-slate-800 relative p-3">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    <div className="h-5 w-16 bg-slate-300 dark:bg-slate-700 rounded-full" />
                    <div className="h-5 w-10 bg-slate-300 dark:bg-slate-700 rounded-full" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-300 dark:bg-slate-700" />
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-3">
                <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, s) => (
                    <div
                      key={s}
                      className="w-3.5 h-3.5 rounded bg-slate-200 dark:bg-slate-800"
                    />
                  ))}
                  <div className="h-3 w-6 bg-slate-200 dark:bg-slate-800 rounded ml-1" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-3.5 w-14 bg-slate-100 dark:bg-slate-800/60 rounded" />
                </div>
                <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-xl mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}