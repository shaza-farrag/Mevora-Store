import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  MessageSquare,
  Minus,
  Package,
  Plus,
  RefreshCw,
  ShoppingCart,
  Star,
} from "lucide-react";

import ProductDetailsSkeleton from "../components/shop/ProductDetailsSkeleton";
import { GetProductById } from "../api/products.api";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";

const formatReviewDate = (dateStr) => {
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

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Gallery & Selection States
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description"); // "description" | "reviews"

  // Action States
  const [addingToCart, setAddingToCart] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  // Review Form States
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProductData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await GetProductById(id);
      const data = res?.data;
      const prod = data?.product || data?.data || data;

      if (!prod || (!prod._id && !prod.id)) {
        throw new Error("Product not found");
      }

      setProduct(prod);
      setSelectedImageIndex(0);
      setQuantity(1);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load product details.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let isCancelled = false;

    const initFetch = async () => {
      try {
        const res = await GetProductById(id);
        const data = res?.data;
        const prod = data?.product || data?.data || data;

        if (!prod || (!prod._id && !prod.id)) {
          throw new Error("Product not found");
        }

        if (!isCancelled) {
          setProduct(prod);
          setSelectedImageIndex(0);
          setQuantity(1);
          setError(null);
        }
      } catch (err) {
        if (!isCancelled) {
          const msg =
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load product details.";
          setError(msg);
          toast.error(msg);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    if (id) {
      initFetch();
    }

    return () => {
      isCancelled = true;
    };
  }, [id]);

  // Check if product is in user's wishlist
  useEffect(() => {
    let cancelled = false;

    const checkWishlist = async () => {
      const token = localStorage.getItem("token");
      if (!user && !token) {
        setIsWishlisted(false);
        return;
      }

      try {
        const res = await api.get("/wishlists/my");
        const items =
          res?.data?.wishlist?.products ||
          res?.data?.wishlist ||
          res?.data?.products ||
          res?.data?.data ||
          [];

        if (!cancelled && Array.isArray(items)) {
          const found = items.some(
            (item) => (item?._id || item?.id || item?.product?._id || item) === id
          );
          setIsWishlisted(found);
        }
      } catch {
        // Ignore silent wishlist error
      }
    };

    if (id) {
      checkWishlist();
    }

    return () => {
      cancelled = true;
    };
  }, [id, user]);

  // Derived values
  const images = Array.isArray(product?.images)
    ? product.images
        .map((img) => (typeof img === "string" ? img : img?.url))
        .filter(Boolean)
    : product?.image
    ? [product.image]
    : [];

  const stock = Number(product?.stock ?? 0);
  const isOutOfStock = stock <= 0;

  const price = Number(product?.price ?? 0);
  const discountPrice =
    product?.discountPrice !== undefined && product?.discountPrice !== null
      ? Number(product.discountPrice)
      : null;

  const hasValidDiscount =
    discountPrice !== null && discountPrice > 0 && discountPrice < price;
  const displayPrice = hasValidDiscount ? discountPrice : price;
  const discountPercent = hasValidDiscount
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

  const reviews = Array.isArray(product?.reviews) ? product.reviews : [];
  const numReviews = product?.numReviews ?? reviews.length;
  const avgRating = Number(product?.averageRating ?? product?.rating ?? 0);

  const categoryLabel =
    typeof product?.category === "object"
      ? product.category?.name
      : product?.category;

  // Image gallery controls
  const handlePrevImage = () => {
    if (images.length <= 1) return;
    setSelectedImageIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    if (images.length <= 1) return;
    setSelectedImageIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1
    );
  };

  // Add to Cart
  const handleAddToCart = async () => {
    if (isOutOfStock || addingToCart) return;

    const token = localStorage.getItem("token");
    if (!user && !token) {
      toast.info("Please log in to add items to your cart.");
      navigate("/login");
      return;
    }

    setAddingToCart(true);
    try {
      await api.post("/carts/items", {
        productId: product._id || product.id || id,
        quantity,
      });
      toast.success(`Added ${quantity} × "${product.name}" to cart!`);
    } catch (err) {
      if (err?.response?.status === 401) {
        toast.info("Please log in to continue.");
        navigate("/login");
        return;
      }
      toast.error(
        err?.response?.data?.message || "Failed to add product to cart."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  // Toggle Wishlist
  const handleToggleWishlist = async () => {
    if (togglingWishlist) return;

    const token = localStorage.getItem("token");
    if (!user && !token) {
      toast.info("Please log in to save products to your wishlist.");
      navigate("/login");
      return;
    }

    const productId = product._id || product.id || id;
    setTogglingWishlist(true);
    try {
      if (isWishlisted) {
        await api.delete(`/wishlists/remove/${productId}`);
        setIsWishlisted(false);
        toast.success("Removed from wishlist.");
      } else {
        await api.post(`/wishlists/add/${productId}`);
        setIsWishlisted(true);
        toast.success("Added to wishlist!");
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        toast.info("Please log in to continue.");
        navigate("/login");
        return;
      }
      toast.error(
        err?.response?.data?.message || "Failed to update wishlist."
      );
    } finally {
      setTogglingWishlist(false);
    }
  };

  // Submit Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!user && !token) {
      toast.info("Please log in to write a review.");
      navigate("/login");
      return;
    }

    if (!reviewComment.trim()) {
      toast.warning("Please write a comment before submitting.");
      return;
    }

    const productId = product._id || product.id || id;
    setSubmittingReview(true);
    try {
      await api.post(`/products/${productId}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      toast.success("Review submitted successfully!");
      setReviewComment("");
      setReviewRating(5);
      await loadProductData();
    } catch (err) {
      if (err?.response?.status === 401) {
        toast.info("Please log in to continue.");
        navigate("/login");
        return;
      }
      toast.error(
        err?.response?.data?.message || "Failed to submit review."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {loading ? (
          <ProductDetailsSkeleton />
        ) : error || !product ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900/50 p-10 text-center max-w-lg mx-auto shadow-xs my-10">
            <div className="w-14 h-14 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Unable to load product
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              {error || "This product may have been removed."}
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Shop
              </Link>
              <button
                type="button"
                onClick={loadProductData}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Top 2-Column Product Showcase */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
              {/* Left: Image Gallery */}
              <div className="space-y-4">
                <div className="relative aspect-square w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs overflow-hidden flex items-center justify-center p-4 sm:p-6">
                  {images.length > 0 ? (
                    <img
                      src={images[selectedImageIndex] || images[0]}
                      alt={product.name}
                      className="w-full h-full object-contain rounded-xl transition-all duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-600">
                      <Package className="w-16 h-16 stroke-1 mb-2" />
                      <span className="text-sm text-slate-400 dark:text-slate-500">
                        No image available
                      </span>
                    </div>
                  )}

                  {/* Prev / Next Gallery Arrows */}
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevImage}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-sm transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextImage}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-sm transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip */}
                {images.length > 1 && (
                  <div className="flex items-center gap-3 overflow-x-auto pb-1">
                    {images.map((imgUrl, idx) => {
                      const isSelected = idx === selectedImageIndex;
                      return (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setSelectedImageIndex(idx)}
                          className={`w-20 h-20 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shrink-0 border-2 transition-all cursor-pointer ${
                            isSelected
                              ? "border-indigo-600 dark:border-indigo-500 shadow-sm"
                              : "border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${product.name} thumbnail ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Product Info */}
              <div className="space-y-5 lg:pt-2">
                {/* Category Badge */}
                {categoryLabel && (
                  <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
                    {categoryLabel}
                  </span>
                )}

                {/* Product Name */}
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  {product.name}
                </h1>

                {/* Rating & Stock Status */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(avgRating)
                            ? "fill-amber-400 text-amber-400"
                            : "fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700"
                        }`}
                      />
                    ))}
                    <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                      ({numReviews})
                    </span>
                  </div>

                  {isOutOfStock ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-semibold border border-rose-200/70 dark:border-rose-500/30">
                      Out of Stock
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-xs font-semibold border border-emerald-200/70 dark:border-emerald-500/30">
                      In Stock ({stock})
                    </span>
                  )}
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    EGP{" "}
                    {displayPrice.toLocaleString(undefined, {
                      minimumFractionDigits: displayPrice % 1 === 0 ? 0 : 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>

                  {hasValidDiscount && (
                    <>
                      <span className="text-base text-slate-400 dark:text-slate-500 line-through">
                        EGP{" "}
                        {price.toLocaleString(undefined, {
                          minimumFractionDigits: price % 1 === 0 ? 0 : 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-bold">
                        -{discountPercent}%
                      </span>
                    </>
                  )}
                </div>

                {/* Quantity + Add to Cart + Wishlist */}
                <div className="flex items-center gap-3 pt-1">
                  {/* Quantity Stepper */}
                  <div className="inline-flex items-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 h-11">
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="px-3 h-full text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-slate-800 dark:text-slate-100 select-none">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity >= stock}
                      onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                      aria-label="Increase quantity"
                      className="px-3 h-full text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || addingToCart}
                    className={`flex-1 h-11 px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                      isOutOfStock
                        ? "bg-indigo-300 dark:bg-indigo-900/50 text-white dark:text-slate-400 cursor-not-allowed"
                        : "bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white shadow-sm cursor-pointer"
                    }`}
                  >
                    {addingToCart ? (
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

                  {/* Wishlist Heart Button */}
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    disabled={togglingWishlist}
                    aria-label={
                      isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                    }
                    className={`w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                      isWishlisted
                        ? "border-rose-200 dark:border-rose-500/40 text-rose-500 bg-rose-50/40 dark:bg-rose-500/15"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/40"
                    }`}
                  >
                    {togglingWishlist ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Heart
                        className={`w-5 h-5 ${
                          isWishlisted ? "fill-rose-500 text-rose-500" : ""
                        }`}
                      />
                    )}
                  </button>
                </div>

                {/* Short Description */}
                {product.shortDescription && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
                    {product.shortDescription}
                  </p>
                )}

                {/* Meta tags (Brand / SKU) */}
                {(product.brand || product.sku) && (
                  <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-500 dark:text-slate-400">
                    {product.brand && (
                      <span>
                        <strong className="text-slate-700 dark:text-slate-200">
                          Brand:
                        </strong>{" "}
                        {product.brand}
                      </span>
                    )}
                    {product.sku && (
                      <span>
                        <strong className="text-slate-700 dark:text-slate-200">
                          SKU:
                        </strong>{" "}
                        {product.sku}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Tabs: Description & Reviews */}
            <div className="pt-4">
              <div className="flex items-center gap-8 border-b border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveTab("description")}
                  className={`pb-3.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                    activeTab === "description"
                      ? "border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400"
                      : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Description
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("reviews")}
                  className={`pb-3.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                    activeTab === "reviews"
                      ? "border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400"
                      : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Reviews ({numReviews})
                </button>
              </div>

              <div className="py-6">
                {activeTab === "description" ? (
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {product.description ||
                      product.shortDescription ||
                      "No detailed description available for this product."}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Write a Review Card */}
                    <form
                      onSubmit={handleSubmitReview}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-2xs space-y-4"
                    >
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        Write a Review
                      </h3>

                      {/* Interactive Star Selector */}
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = star <= (hoverRating || reviewRating);
                          return (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                              aria-label={`Rate ${star} stars`}
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  active
                                    ? "fill-amber-400 text-amber-400"
                                    : "fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <textarea
                        rows={3}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share your thoughts..."
                        className="w-full rounded-xl bg-slate-50/60 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 transition-all resize-y"
                      />

                      <div className="flex items-center justify-end">
                        <button
                          type="submit"
                          disabled={submittingReview}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          {submittingReview ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Submitting...
                            </>
                          ) : (
                            "Submit Review"
                          )}
                        </button>
                      </div>
                    </form>

                    {/* Reviews List */}
                    {reviews.length > 0 ? (
                      <div className="space-y-4">
                        {reviews.map((rev, idx) => {
                          const reviewerName =
                            rev.username ||
                            rev.user?.username ||
                            rev.user?.name ||
                            "Customer";
                          const revRating = Number(rev.rating ?? 5);

                          return (
                            <div
                              key={rev._id || idx}
                              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-2xs space-y-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                  {reviewerName}
                                </span>
                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                  {formatReviewDate(rev.createdAt)}
                                </span>
                              </div>

                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-3.5 h-3.5 ${
                                      star <= revRating
                                        ? "fill-amber-400 text-amber-400"
                                        : "fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700"
                                    }`}
                                  />
                                ))}
                              </div>

                              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                {rev.comment}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500 text-sm flex flex-col items-center gap-2">
                        <MessageSquare className="w-7 h-7 stroke-1.5 text-slate-300 dark:text-slate-600" />
                        <p>No reviews yet. Be the first to review this product!</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

    </div>
  );
}