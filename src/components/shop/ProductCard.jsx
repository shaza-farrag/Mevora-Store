import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star, Package, Loader2 } from "lucide-react";

export default function ProductCard({
  product,
  isWishlisted = false,
  onAddToCart,
  onToggleWishlist,
}) {
  const [addingCart, setAddingCart] = useState(false);
  const [togglingWish, setTogglingWish] = useState(false);
  const [imgError, setImgError] = useState(false);

  const productId = product._id || product.id;
  const stock = Number(product.stock ?? 0);
  const isOutOfStock = stock <= 0;

  const price = Number(product.price ?? 0);
  const discountPrice =
    product.discountPrice !== undefined && product.discountPrice !== null
      ? Number(product.discountPrice)
      : null;

  const hasValidDiscount =
    discountPrice !== null && discountPrice > 0 && discountPrice < price;

  const displayPrice = hasValidDiscount ? discountPrice : price;
  const discountPercent = hasValidDiscount
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

  const imageUrl =
    product.image ||
    (Array.isArray(product.images) && product.images[0]?.url) ||
    (Array.isArray(product.images) && typeof product.images[0] === "string"
      ? product.images[0]
      : null);

  const rating = Number(product.averageRating ?? product.rating ?? 0);
  const numReviews = Number(product.numReviews ?? product.reviews?.length ?? 0);
  const categoryLabel =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;

  const handleCartClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || addingCart) return;

    setAddingCart(true);
    try {
      await onAddToCart?.(product);
    } finally {
      setAddingCart(false);
    }
  };

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (togglingWish) return;

    setTogglingWish(true);
    try {
      await onToggleWishlist?.(product);
    } finally {
      setTogglingWish(false);
    }
  };

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md dark:hover:shadow-slate-950/60 transition-all duration-200 overflow-hidden flex flex-col">
      {/* Image Container */}
      <Link
        to={`/product/${productId}`}
        className="relative block aspect-square bg-slate-100 dark:bg-slate-800/70 overflow-hidden"
      >
        {imageUrl && !imgError ? (
          <img
            src={imageUrl}
            alt={product.name}
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              isOutOfStock ? "opacity-60 grayscale-[30%]" : ""
            }`}
          />
        ) : (
          <div
            className={`w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800/70 ${
              isOutOfStock
                ? "bg-slate-400/40 dark:bg-slate-950/60 text-slate-600 dark:text-slate-400"
                : ""
            }`}
          >
            <Package className="w-10 h-10 stroke-1.5 mb-1" />
            <span className="text-xs font-medium px-3 text-center line-clamp-1">
              {product.name}
            </span>
          </div>
        )}

        {/* Darkened overlay for Out of Stock */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-slate-900/45 dark:bg-slate-950/65 flex items-center justify-center pointer-events-none">
            <span className="px-3.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/90 text-rose-600 dark:text-rose-400 text-xs font-semibold shadow-sm border border-rose-200/80 dark:border-rose-500/30">
              Out of Stock
            </span>
          </div>
        )}

        {/* Top-left Category & Discount Badges */}
        <div className="absolute top-3 left-3 right-12 flex flex-wrap items-center gap-1.5 pointer-events-none">
          {categoryLabel && (
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-100/95 dark:bg-indigo-950/90 text-indigo-700 dark:text-indigo-300 border border-transparent dark:border-indigo-500/30 text-[11px] font-semibold backdrop-blur-xs">
              {categoryLabel}
            </span>
          )}
          {hasValidDiscount && discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-100/95 dark:bg-rose-950/90 text-rose-600 dark:text-rose-400 border border-transparent dark:border-rose-500/30 text-[11px] font-bold backdrop-blur-xs">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlistClick}
          disabled={togglingWish}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-xs cursor-pointer ${
            isWishlisted
              ? "bg-white dark:bg-slate-900 text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800"
              : "bg-white/85 dark:bg-slate-900/85 text-slate-500 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-900"
          }`}
        >
          {togglingWish ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-400 dark:text-slate-500" />
          ) : (
            <Heart
              className={`w-4 h-4 ${
                isWishlisted ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
          )}
        </button>
      </Link>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          <Link
            to={`/product/${productId}`}
            className="block font-semibold text-sm text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-1"
            title={product.name}
          >
            {product.name}
          </Link>

          {/* Star Rating */}
          <div className="flex items-center gap-1">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= Math.round(rating);
                return (
                  <Star
                    key={star}
                    className={`w-3.5 h-3.5 ${
                      filled
                        ? "fill-amber-400 text-amber-400"
                        : "fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700"
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500 ml-0.5">
              ({numReviews})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2 pt-0.5 flex-wrap">
            <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
              EGP{" "}
              {displayPrice.toLocaleString(undefined, {
                minimumFractionDigits: displayPrice % 1 === 0 ? 0 : 2,
                maximumFractionDigits: 2,
              })}
            </span>
            {hasValidDiscount && (
              <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                EGP{" "}
                {price.toLocaleString(undefined, {
                  minimumFractionDigits: price % 1 === 0 ? 0 : 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart / Out of Stock Button */}
        <button
          type="button"
          onClick={handleCartClick}
          disabled={isOutOfStock || addingCart}
          className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
            isOutOfStock
              ? "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed"
              : "bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white shadow-xs cursor-pointer"
          }`}
        >
          {addingCart ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Adding...
            </>
          ) : isOutOfStock ? (
            <>
              <ShoppingCart className="w-4 h-4" />
              Out of Stock
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}