import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowLeft,
  Package,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";

import { GetMyWishlist, RemoveFromWishlist } from "../api/wishlist.api.jsx";
import { AddToCart } from "../api/cart.api.jsx";
import { useAuth } from "../context/useAuth";
import { useStore } from "../context/useStore";

const getWishlistItems = (data) => {
  const candidates = [
    data?.wishlist?.products,
    data?.wishlist?.items,
    data?.wishlist,
    data?.products,
    data?.items,
    data?.data?.wishlist?.products,
    data?.data?.wishlist?.items,
    data?.data?.wishlist,
    data?.data?.products,
    data?.data?.items,
    data?.data,
  ];

  return candidates.find(Array.isArray) || [];
};

const getProduct = (item) => item?.product || item;

const getProductId = (item) => {
  const product = getProduct(item);
  const id = product?._id || product?.id || item?.productId;
  return id ? String(id) : null;
};

export default function Wishlist() {
  const { user } = useAuth();
  const { refreshCounts } = useStore();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [addingId, setAddingId] = useState(null);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await GetMyWishlist();
      const items = getWishlistItems(response?.data);

      setProducts(
        items
          .map((item) => getProduct(item))
          .filter((product) => getProductId(product))
      );
    } catch (err) {
      console.error("Wishlist error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load your wishlist. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initWishlist = async () => {
      try {
        const response = await GetMyWishlist();
        const items = getWishlistItems(response?.data);

        if (isMounted) {
          setProducts(
            items
              .map((item) => getProduct(item))
              .filter((product) => getProductId(product))
          );
        }
      } catch (err) {
        console.error("Wishlist error:", err);
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load your wishlist. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initWishlist();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleRemove = async (productId) => {
    if (!productId || removingId) return;

    setRemovingId(productId);

    try {
      await RemoveFromWishlist(productId);

      setProducts((prev) =>
        prev.filter((product) => getProductId(product) !== productId)
      );

      await refreshCounts();
      toast.success("Removed from wishlist.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not remove this product."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const handleAddToCart = async (productId) => {
    if (!productId || addingId) return;

    setAddingId(productId);

    try {
      await AddToCart({ productId, quantity: 1 });
      await refreshCounts();
      toast.success("Product added to cart!");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not add product to cart."
      );
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-9 h-9 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-rose-500 mb-5">{error}</p>
        <button
          onClick={fetchWishlist}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white"
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 mb-8"
        >
          <ArrowLeft size={17} />
          Continue Shopping
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-9">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                My Wishlist
              </h1>
            </div>

            <p className="text-slate-500 dark:text-slate-400">
              Your favorite products, all in one place.
            </p>
          </div>

          <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-2 rounded-full w-fit">
            {products.length} {products.length === 1 ? "Item" : "Items"}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl py-20 px-5 text-center">
            <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center mx-auto mb-5">
              <Heart className="w-9 h-9 text-rose-400" />
            </div>

            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
              Your Wishlist is Empty
            </h2>

            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-7">
              You haven&apos;t added any products to your wishlist yet. Explore
              our collection and save your favorites!
            </p>

            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
            >
              Explore Products
              <ArrowLeft size={17} className="rotate-180" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => {
              const productId = getProductId(product);
              const image =
                product.image ||
                (Array.isArray(product.images)
                  ? typeof product.images[0] === "string"
                    ? product.images[0]
                    : product.images[0]?.url
                  : null);

              const price = Number(product.price || 0);

              return (
                <article
                  key={productId}
                  className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-lg transition-all"
                >
                  <div className="relative aspect-square bg-slate-100 dark:bg-slate-800">
                    <Link to={`/product/${productId}`}>
                      {image ? (
                        <img
                          src={image}
                          alt={product.name || "Product"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-12 h-12 text-slate-400" />
                        </div>
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleRemove(productId)}
                      disabled={removingId === productId}
                      aria-label="Remove from wishlist"
                      className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white dark:bg-slate-900 shadow-md flex items-center justify-center text-rose-500 hover:bg-rose-50 disabled:opacity-50"
                    >
                      {removingId === productId ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Heart className="w-5 h-5 fill-rose-500" />
                      )}
                    </button>
                  </div>

                  <div className="p-4">
                    <Link
                      to={`/product/${productId}`}
                      className="block font-semibold text-slate-800 dark:text-white hover:text-indigo-600 line-clamp-1"
                    >
                      {product.name || "Unnamed Product"}
                    </Link>

                    <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-2">
                      EGP {price.toLocaleString()}
                    </p>

                    <div className="flex gap-2 mt-4">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(productId)}
                        disabled={addingId === productId}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-60"
                      >
                        {addingId === productId ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <ShoppingCart size={17} />
                        )}
                        Add to Cart
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemove(productId)}
                        disabled={removingId === productId}
                        aria-label="Delete product"
                        className="w-11 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-500 hover:border-rose-300"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}