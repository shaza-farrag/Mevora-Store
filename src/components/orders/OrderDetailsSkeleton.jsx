export default function OrderDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      {/* Breadcrumb */}
      <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />

      {/* Page Head */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-36 rounded bg-slate-100 dark:bg-slate-800/60" />
        </div>
        <div className="h-7 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>

      {/* Main Grid */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Left Column: Timeline + Items */}
        <div className="space-y-6 lg:col-span-2">
          {/* Order Status Card */}
          <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="h-5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[...Array(4)].map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 shrink-0 rounded-full bg-slate-200 dark:bg-slate-800" />
                    <div className="h-1 flex-1 rounded-full bg-slate-200 dark:bg-slate-800" />
                  </div>
                  <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>

          {/* Items List Card */}
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="h-5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {[...Array(3)].map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="h-14 w-14 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-2">
                      <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="h-3 w-24 rounded bg-slate-100 dark:bg-slate-800/60" />
                    </div>
                  </div>
                  <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Payment Summary + Address + Actions */}
        <div className="space-y-6">
          {/* Payment Summary */}
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="h-5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-3">
              <div className="flex justify-between">
                <div className="h-3.5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-20 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="flex justify-between">
                <div className="h-3.5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-14 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="h-4 w-14 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
            <div className="h-8 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          </div>

          {/* Delivery Address */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="h-5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2">
              <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3.5 w-48 rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-3.5 w-40 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2.5">
            <div className="h-10 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    </div>
  );
}