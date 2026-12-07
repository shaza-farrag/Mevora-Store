import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

export default function EmptyCart() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <ShoppingCart size={64} className="mb-8 text-slate-400" />
      <h2 className="mb-3 text-2xl font-bold text-slate-900">Your cart is empty</h2>
      <p className="mb-8 max-w-md text-slate-500">
        Looks like you haven't added anything to your cart yet. Start shopping and
        find something you love!
      </p>
      <Link
        to="/shop"
        className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
      >
        Start Shopping
      </Link>
    </div>
  );
}