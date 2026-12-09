import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  MapPin,
  Package,
  Printer,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { CancelOrder, GetOrderById } from "../api/orders.api";

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const STATUS_STYLES = {
  pending:
    "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30",
  processing:
    "bg-indigo-50 text-indigo-700 border-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-400 dark:border-indigo-500/30",
  shipped:
    "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30",
  delivered:
    "bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30",
  cancelled:
    "bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30",
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const formatMoney = (amount) =>
  `EGP ${Number(amount ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: Number(amount ?? 0) % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export default function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await GetOrderById(id);
      const ord = data?.order || data?.data || data;
      if (!ord || (!ord._id && !ord.id)) {
        throw new Error("Order not found");
      }
      setOrder(ord);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Couldn't load this order.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        const { data } = await GetOrderById(id);
        const ord = data?.order || data?.data || data;
        if (!ord || (!ord._id && !ord.id)) {
          throw new Error("Order not found");
        }
        if (isMounted) setOrder(ord);
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Couldn't load this order."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (id) init();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    setCancelling(true);
    try {
      const { data } = await CancelOrder(id);
      toast.success(data?.message || "Order cancelled successfully.");
      await loadOrder();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to cancel this order."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 animate-pulse space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-9 w-56 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="h-36 rounded-2xl bg-white p-6 dark:bg-slate-900" />
            <div className="h-64 rounded-2xl bg-white p-6 dark:bg-slate-900" />
          </div>
          <div className="space-y-6">
            <div className="h-48 rounded-2xl bg-white p-6 dark:bg-slate-900" />
            <div className="h-40 rounded-2xl bg-white p-6 dark:bg-slate-900" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-12">
        <div className="w-full rounded-2xl border border-rose-200 bg-white p-10 text-center shadow-2xs dark:border-rose-900/50 dark:bg-slate-900">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-950/60">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100">
            Order not found
          </h2>
          <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
            {error || "We couldn't find an order with that number."}
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              to="/my-orders"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              All Orders
            </Link>
            <button
              type="button"
              onClick={loadOrder}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  const orderId = order._id || order.id;
  const statusKey = (order.status || "processing").toLowerCase();
  const statusClass = STATUS_STYLES[statusKey] || STATUS_STYLES.processing;

  const currentStepIndex = TIMELINE_STEPS.findIndex(
    (step) => step.key === statusKey
  );

  const items = order.items || order.orderItems || [];
  const totalItemsCount = items.reduce(
    (acc, i) => acc + Number(i.quantity ?? i.qty ?? 1),
    0
  );

  const subtotal =
    order.subtotal ??
    items.reduce(
      (acc, i) =>
        acc + Number(i.price ?? 0) * Number(i.quantity ?? i.qty ?? 1),
      0
    );
  const shipping = Number(order.shippingPrice ?? order.shipping ?? 0);
  const discount = Number(order.discountAmount ?? order.discount ?? 0);
  const total =
    order.totalPrice ?? order.totalAmount ?? order.total ?? subtotal + shipping - discount;

  const address = order.shippingAddress || order.address || {};

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <Link
        to="/my-orders"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to my orders
      </Link>

      {/* Page Head */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Order #{String(orderId).slice(-8).toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Placed on {formatDate(order.createdAt || order.date)}
          </p>
        </div>

        <span
          className={`rounded-full border px-3.5 py-1 text-xs font-semibold capitalize ${statusClass}`}
        >
          {statusKey}
        </span>
      </div>

      {/* Main Grid */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Left Column: Status Timeline + Items */}
        <div className="space-y-6 lg:col-span-2">
          {/* Status Card */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-5 text-base font-bold text-slate-900 dark:text-slate-100">
              Order Status
            </h2>

            {statusKey === "cancelled" ? (
              <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold">This order was cancelled.</p>
                  {order.note && <p className="mt-1 text-xs">{order.note}</p>}
                </div>
              </div>
            ) : (
              <ol className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {TIMELINE_STEPS.map((step, idx) => {
                  const isDone =
                    currentStepIndex >= 0 ? idx <= currentStepIndex : idx === 0;
                  const isCurrent = idx === currentStepIndex;

                  return (
                    <li key={step.key} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isDone
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                          }`}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        <div
                          className={`h-1 flex-1 rounded-full ${
                            isDone
                              ? "bg-indigo-600"
                              : "bg-slate-200 dark:bg-slate-800"
                          }`}
                        />
                      </div>
                      <p
                        className={`text-xs font-semibold ${
                          isCurrent
                            ? "text-indigo-600 dark:text-indigo-400"
                            : isDone
                            ? "text-slate-800 dark:text-slate-200"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {step.label}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Items Card */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-slate-100">
              Items ({totalItemsCount})
            </h2>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item, idx) => {
                const qty = Number(item.quantity ?? item.qty ?? 1);
                const price = Number(item.price ?? 0);
                const img =
                  item.image ||
                  item.product?.image ||
                  item.product?.images?.[0]?.url ||
                  item.product?.images?.[0];
                const name = item.name || item.product?.name || "Product";

                return (
                  <div
                    key={item._id || idx}
                    className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
                        {img ? (
                          <img
                            src={img}
                            alt={name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-6 w-6 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {formatMoney(price)} × {qty}
                        </p>
                      </div>
                    </div>

                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {formatMoney(price * qty)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Payment Summary + Delivery Address + Actions */}
        <aside className="space-y-6">
          {/* Payment Summary */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-slate-100">
              Payment Summary
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {formatMoney(subtotal)}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount</span>
                  <span>-{formatMoney(discount)}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Shipping</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {shipping > 0 ? formatMoney(shipping) : "Free"}
                </span>
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900 dark:border-slate-800 dark:text-slate-100">
                <span>Total</span>
                <span className="text-indigo-600 dark:text-indigo-400">
                  {formatMoney(total)}
                </span>
              </div>
            </div>

            {(order.paymentMethod || order.payment) && (
              <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                Paid with{" "}
                <strong className="capitalize text-slate-700 dark:text-slate-200">
                  {order.paymentMethod || order.payment}
                </strong>
              </p>
            )}
          </section>

          {/* Delivery Address */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              <MapPin className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Delivery Address
            </h2>

            <address className="space-y-1 text-sm not-italic text-slate-600 dark:text-slate-300">
              {address.fullName || address.name ? (
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {address.fullName || address.name}
                </p>
              ) : null}
              <p>{address.street || address.line || address.address || "—"}</p>
              <p>
                {[address.city, address.governorate, address.country]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {address.phone && (
                <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                  Phone: {address.phone}
                </p>
              )}
            </address>
          </section>

          {/* Actions */}
          <div className="space-y-2.5">
            {!["shipped", "delivered", "cancelled"].includes(statusKey) && (
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-60 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
              >
                {cancelling ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    Cancel Order
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              Download Invoice
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}