import { Trash2 } from "lucide-react";

export default function CartItem({ item, onQuantityChange, onRemove }) {
  const image = item.image || item.product?.image;
  const name = item.name || item.product?.name;

  return (
    <div className="flex gap-4 py-5 first:pt-0 last:pb-0">
      <img
        src={image}
        alt={name}
        className="h-24 w-24 rounded-lg bg-slate-100 object-cover dark:bg-slate-700"
      />

      <div className="flex-1">
        <h3 className="font-medium">{name}</h3>
        <p className="font-bold text-indigo-600 dark:text-indigo-400">
          {Number(item.price).toFixed(2)} EGP
        </p>

        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={() => onQuantityChange(item.quantity - 1)}
            disabled={item.quantity <= 1}
            className="h-8 w-8 rounded-md border border-slate-200 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700 disabled:opacity-40"
          >
            −
          </button>
          <span className="w-6 text-center">{item.quantity}</span>
          <button
            onClick={() => onQuantityChange(item.quantity + 1)}
            className="h-8 w-8 rounded-md border border-slate-200 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700 disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col items-end justify-between">
        <button
          onClick={onRemove}
          aria-label="Remove item"
          className="text-slate-400 hover:text-red-500 dark:text-slate-200"
        >
          <Trash2 size={18} />
        </button>
        <span className="font-semibold">
          {(item.price * item.quantity).toFixed(2)} EGP
        </span>
      </div>
    </div>
  );
}