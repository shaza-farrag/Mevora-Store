import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  GetMyCart,
  UpdateItemQuantity,
  RemoveItemFromCart,
  ApplyCoupon,
  RemoveCoupon,
} from "../api/cart.api";
import Spinner from "../components/Spinner";
import EmptyCart from "../components/cart/EmptyCart";
import CartItem from "../components/cart/CartItem";
import CouponBox from "../components/cart/CouponBox";
import OrderSummary from "../components/cart/OrderSummary";

const normalizeCartItem = (item) => {
  const prod =
    typeof item.product === "object" && item.product !== null
      ? item.product
      : {};
  const image =
    item.image ||
    prod.image ||
    (Array.isArray(prod.images) && prod.images[0]?.url) ||
    (Array.isArray(prod.images) && typeof prod.images[0] === "string"
      ? prod.images[0]
      : "") ||
    "";

  return {
    ...item,
    productId: prod._id || prod.id || item.product,
    name: item.name || prod.name || "Product",
    price: item.price ?? prod.discountPrice ?? prod.price ?? 0,
    image,
  };
};

function Cart() {
  const [cart, setCart] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    const { data } = await GetMyCart();
    setCart(data);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initCart = async () => {
      try {
        const { data } = await GetMyCart();
        if (isMounted) setCart(data);
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || "Failed to load your cart");
        }
      }
    };

    initCart();

    return () => {
      isMounted = false;
    };
  }, []);

  async function run(request) {
    setBusy(true);
    try {
      const { data } = await request();
      await loadCart();
      toast.success(data?.message ?? "Done");
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Something went wrong");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleApplyCoupon(e) {
    e.preventDefault();
    if (!code.trim()) return toast.warning("Please enter a coupon code");

    const applied = await run(() =>
      ApplyCoupon({ code: code.trim().toUpperCase() })
    );
    if (applied) setCode("");
  }

  if (error) return <p className="p-10 text-center text-red-600">{error}</p>;
  if (!cart || busy) return <Spinner />;

  const items = cart.items ?? [];
  if (items.length === 0) return <EmptyCart />;

  const coupon = cart.coupon;
  const subtotal = cart.subtotal ?? 0;
  const discount = cart.discountAmount ?? 0;
  const tax = Math.round((subtotal - discount) * 0.14);
  const total = subtotal - discount + tax;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 text-slate-800 dark:text-slate-100">
      <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

      <div className="grid items-start gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800">
            {items.map((rawItem) => {
              const item = normalizeCartItem(rawItem);
              return (
                <CartItem
                  key={item._id || item.productId}
                  item={item}
                  onQuantityChange={(quantity) =>
                    run(() =>
                      UpdateItemQuantity({ productId: item.productId, quantity })
                    )
                  }
                  onRemove={() => run(() => RemoveItemFromCart(item.productId))}
                />
              );
            })}
          </div>

          <CouponBox
            coupon={coupon}
            code={code}
            onCodeChange={setCode}
            onApply={handleApplyCoupon}
            onRemove={() => run(RemoveCoupon)}
          />

          <Link
            to="/shop"
            className="inline-block font-medium text-indigo-600 dark:text-indigo-400"
          >
            ← Continue Shopping
          </Link>
        </div>

        <OrderSummary cart={{ discount, tax, total }} subtotal={subtotal} />
      </div>
    </main>
  );
}

export default Cart;