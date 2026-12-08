import { Tag, X } from "lucide-react";

export default function CouponBox({ coupon, code, onCodeChange, onApply, onRemove }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h2 className="mb-4 flex items-center gap-2 font-semibold">
        <Tag size={18} /> Coupon Code
      </h2>

      {coupon ? (
        <div className="flex items-center justify-between rounded-lg bg-green-50 px-4 py-3 text-green-700 dark:bg-emerald-500/15 dark:text-green-400">
          <span>Coupon "{coupon}" applied</span>
          <button
            onClick={onRemove}
            aria-label="Remove coupon"
            className="text-red-500"
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <form onSubmit={onApply} className="flex gap-3">
          <input
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            placeholder="Enter coupon code"
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-4 py-2 outline-none dark:border-slate-600 focus:border-indigo-500"
          />
          <button
            className="rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white hover:bg-indigo-700"
          >
            Apply
          </button>
        </form>
      )}
    </div>
  );
}