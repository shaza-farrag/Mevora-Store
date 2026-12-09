import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  Loader2,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
} from "lucide-react";
import { GetMyOrders } from "../api/orders.api";
import MyOrdersSkeleton from "../components/orders/MyOrdersSkeleton";

const TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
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

const LIMIT = 10;

const extractOrders = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.orders)) return data.orders;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.orders)) return data.data.orders;
  if (Array.isArray(data?.myOrders)) return data.myOrders;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.docs)) return data.docs;
  return [];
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

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  // Pagination states
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(null);

  const checkHasMore = (data, fetchedList, currentPage) => {
    const totalPages =
      data?.totalPages ?? data?.pagination?.totalPages ?? data?.pages;
    const total =
      data?.totalOrders ??
      data?.total ??
      data?.count ??
      data?.pagination?.total;

    if (typeof total === "number") setTotalCount(total);

    if (typeof totalPages === "number") {
      return currentPage < totalPages;
    }
    if (typeof total === "number") {
      return currentPage * LIMIT < total;
    }
    // لو الباك إند مبيبعتش totalPages، لو رجع عدد يساوي LIMIT يبقى غالباً فيه صفحة تانية
    return fetchedList.length === LIMIT;
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await GetMyOrders({ page: 1, limit: LIMIT });
      const list = extractOrders(data);
      setOrders(list);
      setPage(1);
      setHasMore(checkHasMore(data, list, 1));
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Couldn't load your orders.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        const { data } = await GetMyOrders({ page: 1, limit: LIMIT });
        const list = extractOrders(data);
        if (isMounted) {
          setOrders(list);
          setPage(1);
          setHasMore(checkHasMore(data, list, 1));
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message || "Couldn't load your orders."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    init();
    return () => {
      isMounted = false;
    };
  }, []);

  // تحميل باقي الأوردرز
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;

    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const { data } = await GetMyOrders({ page: nextPage, limit: LIMIT });
      const newList = extractOrders(data);

      setOrders((prev) => {
        const existingIds = new Set(prev.map((o) => o._id || o.id));
        const uniqueNew = newList.filter(
          (o) => !existingIds.has(o._id || o.id)
        );
        return [...prev, ...uniqueNew];
      });

      setPage(nextPage);
      setHasMore(newList.length > 0 && checkHasMore(data, newList, nextPage));
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to load more orders."
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      const status = (order.status || "processing").toLowerCase();
      if (filter !== "all" && status !== filter) return false;

      if (!q) return true;

      const orderId = String(order._id || order.id || "").toLowerCase();
      const items = order.items || order.orderItems || [];
      const matchesItem = items.some((item) => {
        const name = (item.name || item.product?.name || "").toLowerCase();
        return name.includes(q);
      });

      return orderId.includes(q) || matchesItem;
    });
  }, [orders, filter, query]);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Head */}
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
          My Orders
        </h1>
        {!loading && !error && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing {filteredOrders.length} of {totalCount ?? orders.length}{" "}
            orders
          </p>
        )}
      </div>

      {/* Toolbar: Filter Tabs & Search */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by order ID or product"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <MyOrdersSkeleton />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center shadow-2xs dark:border-rose-900/50 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-950/60">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mb-1 text-lg font-bold text-slate-900 dark:text-slate-100">
            Couldn&apos;t load your orders
          </h2>
          <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
            {error}
          </p>
          <button
            type="button"
            onClick={fetchOrders}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mb-1 text-lg font-bold text-slate-900 dark:text-slate-100">
            No orders found
          </h2>
          <p className="mx-auto mb-5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {orders.length > 0
              ? "Try another filter or search term."
              : "You haven't placed any orders yet."}
          </p>
          {hasMore ? (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
              Load More Orders
            </button>
          ) : (
            <Link
              to="/shop"
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              Continue Shopping
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const orderId = order._id || order.id;
            const items = order.items || order.orderItems || [];
            const totalItemsCount = items.reduce(
              (acc, item) => acc + Number(item.quantity ?? item.qty ?? 1),
              0
            );
            const totalAmount =
              order.totalPrice ??
              order.totalAmount ??
              order.total ??
              items.reduce(
                (acc, item) =>
                  acc +
                  Number(item.price ?? 0) *
                    Number(item.quantity ?? item.qty ?? 1),
                0
              );

            const statusKey = (order.status || "processing").toLowerCase();
            const statusClass =
              STATUS_STYLES[statusKey] || STATUS_STYLES.processing;

            return (
              <Link
                key={orderId}
                to={`/orders/${orderId}`}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40 sm:flex-row sm:items-center"
              >
                {/* Left: Thumbnails + Details */}
                <div className="flex items-start gap-4 sm:items-center">
                  <div className="flex -space-x-2 overflow-hidden">
                    {items.slice(0, 3).map((item, idx) => {
                      const img =
                        item.image ||
                        item.product?.image ||
                        item.product?.images?.[0]?.url ||
                        item.product?.images?.[0];
                      return (
                        <div
                          key={item._id || idx}
                          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-slate-100 dark:border-slate-900 dark:bg-slate-800"
                        >
                          {img ? (
                            <img
                              src={img}
                              alt={item.name || "Product"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-slate-400" />
                          )}
                        </div>
                      );
                    })}
                    {items.length > 3 && (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-white bg-slate-100 text-xs font-bold text-slate-600 dark:border-slate-900 dark:bg-slate-800 dark:text-slate-300">
                        +{items.length - 3}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="font-bold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                      #{String(orderId).slice(-8).toUpperCase()}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{formatDate(order.createdAt || order.date)}</span>
                      <span>•</span>
                      <span>
                        {totalItemsCount}{" "}
                        {totalItemsCount === 1 ? "item" : "items"}
                      </span>
                    </div>
                    <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {items
                        .map((i) => i.name || i.product?.name || "Product")
                        .join(", ")}
                    </p>
                  </div>
                </div>

                {/* Right: Price & Status Badge */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 sm:flex-col sm:items-end sm:border-none sm:pt-0">
                  <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                    {formatMoney(totalAmount)}
                  </span>
                  <span
                    className={`mt-1 inline-block rounded-full border px-3 py-0.5 text-xs font-semibold capitalize ${statusClass}`}
                  >
                    {statusKey}
                  </span>
                </div>
              </Link>
            );
          })}

          {/* Load More Button */}
          {hasMore && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-6 py-2.5 text-sm font-semibold text-indigo-600 shadow-2xs transition-all hover:bg-indigo-50 disabled:opacity-60 dark:border-indigo-500/30 dark:bg-slate-900 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading more...
                  </>
                ) : (
                  "Load More Orders"
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  );
}