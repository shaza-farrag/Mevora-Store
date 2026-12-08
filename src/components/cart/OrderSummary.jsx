import { Link } from "react-router-dom";

export default function OrderSummary({ cart, subtotal }) {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h2 className="mb-5 text-xl font-bold">Order Summary</h2>

      <div className="space-y-3 text-slate-500 dark:text-slate-200">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{subtotal.toFixed(2)} EGP</span>
        </div>
        {cart.discount > 0 && (
          <div className="flex justify-between text-green-600 dark:text-green-400">
            <span>Discount</span>
            <span>- {cart.discount.toFixed(2)} EGP</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Shipping</span>
          {cart.shipping ? (
            <span> {cart.shipping.toFixed(2)} EGP</span>
          ) : (
            <span className="text-green-600 dark:text-green-400">Free</span>
          )}
        </div>
        <div className="flex justify-between">
          <span>Tax (14%)</span>
          <span>{cart.tax.toFixed(2)} EGP </span>
        </div>
      </div>

      <div className="my-5 flex justify-between border-t border-slate-200 pt-5 font-bold dark:border-slate-700">
        <span>Total</span>
        <span className="text-indigo-600 dark:text-indigo-400">
           {cart.total.toFixed(2)} EGP
        </span>
      </div>

      <Link
        to="/checkout"
        className="block rounded-lg bg-indigo-600 py-3 text-center font-medium text-white hover:bg-indigo-700"
      >
        Proceed to Checkout
      </Link>
      <Link to="/shop" className="mt-4 block text-center text-indigo-600 dark:text-indigo-400">
        Continue Shopping
      </Link>
    </aside>
  );
}