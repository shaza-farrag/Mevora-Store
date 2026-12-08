import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  PackageX,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import ProductCard from "../components/shop/ProductCard";
import ShopSkeleton from "../components/shop/ShopSkeleton";
import { GetProducts, SearchProducts } from "../api/products.api";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";

const SORT_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Top Rated" },
  { value: "newest", label: "Newest" },
];

const ITEMS_PER_PAGE = 12;

export default function Shop() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  // Products & API states
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(new Set());

  // Filter states (initialized from URL params if any)
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("search") || ""
  );
  const [debouncedSearch, setDebouncedSearch] = useState(
    () => searchParams.get("search") || ""
  );
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get("category") || "all"
  );
  const [minPrice, setMinPrice] = useState(() => searchParams.get("min") || "");
  const [maxPrice, setMaxPrice] = useState(() => searchParams.get("max") || "");
  const [sortBy, setSortBy] = useState(
    () => searchParams.get("sort") || "default"
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setCurrentPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch products from API
  const fetchProducts = useCallback(async (search = "") => {
    setLoading(true);
    setError(null);
    try {
      const response = search
        ? await SearchProducts({ q: search, keyword: search, limit: 100 })
        : await GetProducts({ limit: 100 });

      const data = response?.data;
      const list =
        data?.products ||
        data?.data?.products ||
        (Array.isArray(data?.data) ? data.data : null) ||
        (Array.isArray(data) ? data : []);

      setProducts(Array.isArray(list) ? list : []);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load products. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const loadProducts = async () => {
      try {
        const response = debouncedSearch
          ? await SearchProducts({
              q: debouncedSearch,
              keyword: debouncedSearch,
              limit: 100,
            })
          : await GetProducts({ limit: 100 });

        const data = response?.data;
        const list =
          data?.products ||
          data?.data?.products ||
          (Array.isArray(data?.data) ? data.data : null) ||
          (Array.isArray(data) ? data : []);

        if (!isCancelled) {
          setProducts(Array.isArray(list) ? list : []);
          setError(null);
        }
      } catch (err) {
        if (!isCancelled) {
          const msg =
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load products. Please try again.";
          setError(msg);
          toast.error(msg);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isCancelled = true;
    };
  }, [debouncedSearch]);

  // Fetch user's wishlist when authenticated
  useEffect(() => {
    let cancelled = false;

    const loadWishlist = async () => {
      const token = localStorage.getItem("token");
      if (!user && !token) {
        setWishlistIds(new Set());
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
          const ids = new Set(
            items.map((item) => item?._id || item?.id || item?.product?._id || item)
          );
          setWishlistIds(ids);
        }
      } catch {
        // Ignore silent wishlist fetch errors
      }
    };

    loadWishlist();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Sync URL params cleanly
  useEffect(() => {
    const nextParams = {};
    if (debouncedSearch) nextParams.search = debouncedSearch;
    if (selectedCategory !== "all") nextParams.category = selectedCategory;
    if (minPrice) nextParams.min = minPrice;
    if (maxPrice) nextParams.max = maxPrice;
    if (sortBy !== "default") nextParams.sort = sortBy;

    setSearchParams(nextParams, { replace: true });
  }, [
    debouncedSearch,
    selectedCategory,
    minPrice,
    maxPrice,
    sortBy,
    setSearchParams,
  ]);

  // Extract unique categories dynamically
  const categories = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const cat =
        typeof p.category === "object" ? p.category?.name : p.category;
      if (cat && typeof cat === "string") {
        const normalized = cat.trim();
        if (normalized && !map.has(normalized.toLowerCase())) {
          map.set(normalized.toLowerCase(), normalized);
        }
      }
    });
    return Array.from(map.values());
  }, [products]);

  // Filter and sort products client-side for instant responsiveness
  const filteredProducts = useMemo(() => {
    const getEffectivePrice = (p) => {
      const base = Number(p.price ?? 0);
      const disc =
        p.discountPrice !== undefined && p.discountPrice !== null
          ? Number(p.discountPrice)
          : null;
      return disc !== null && disc > 0 && disc < base ? disc : base;
    };

    const list = products.filter((p) => {
      // Category filter
      if (selectedCategory !== "all") {
        const cat =
          typeof p.category === "object" ? p.category?.name : p.category;
        if (
          !cat ||
          cat.toLowerCase() !== selectedCategory.toLowerCase()
        ) {
          return false;
        }
      }

      // Price range filter
      const effectivePrice = getEffectivePrice(p);
      if (minPrice !== "" && effectivePrice < Number(minPrice)) {
        return false;
      }
      if (maxPrice !== "" && effectivePrice > Number(maxPrice)) {
        return false;
      }

      return true;
    });

    // Sorting
    if (sortBy === "price-asc") {
      list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (sortBy === "rating-desc") {
      list.sort(
        (a, b) =>
          Number(b.averageRating ?? b.rating ?? 0) -
          Number(a.averageRating ?? a.rating ?? 0)
      );
    } else if (sortBy === "newest") {
      list.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }

    return list;
  }, [products, selectedCategory, minPrice, maxPrice, sortBy]);

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, safePage]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("default");
    setCurrentPage(1);
  };

  // Add to Cart handler
  const handleAddToCart = async (product) => {
    const token = localStorage.getItem("token");
    if (!user && !token) {
      toast.info("Please log in to add items to your cart.");
      navigate("/login");
      return;
    }

    const productId = product._id || product.id;
    try {
      await api.post("/carts/items", { productId, quantity: 1 });
      toast.success(`"${product.name}" added to cart!`);
    } catch (err) {
      if (err?.response?.status === 401) {
        toast.info("Please log in to continue.");
        navigate("/login");
        return;
      }
      toast.error(
        err?.response?.data?.message || "Failed to add product to cart."
      );
    }
  };

  // Toggle Wishlist handler
  const handleToggleWishlist = async (product) => {
    const token = localStorage.getItem("token");
    if (!user && !token) {
      toast.info("Please log in to save products to your wishlist.");
      navigate("/login");
      return;
    }

    const productId = product._id || product.id;
    const currentlyWishlisted = wishlistIds.has(productId);

    try {
      if (currentlyWishlisted) {
        await api.delete(`/wishlists/remove/${productId}`);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
        toast.success("Removed from wishlist.");
      } else {
        await api.post(`/wishlists/add/${productId}`);
        setWishlistIds((prev) => new Set(prev).add(productId));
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
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sortBy !== "default";

  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
          Category
        </h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            <input
              type="radio"
              name="category"
              value="all"
              checked={selectedCategory === "all"}
              onChange={() => {
                setSelectedCategory("all");
                setCurrentPage(1);
              }}
              className="w-4 h-4 accent-indigo-600 dark:accent-indigo-500 cursor-pointer"
            />
            <span>All</span>
          </label>

          {categories.map((cat) => (
            <label
              key={cat}
              className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors capitalize"
            >
              <input
                type="radio"
                name="category"
                value={cat}
                checked={selectedCategory.toLowerCase() === cat.toLowerCase()}
                onChange={() => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                }}
                className="w-4 h-4 accent-indigo-600 dark:accent-indigo-500 cursor-pointer"
              />
              <span className="truncate">{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
          Price Range
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 transition-all"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 transition-all"
          />
        </div>
      </div>

      {/* Sort By */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
          Sort By
        </h3>
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 transition-all cursor-pointer"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="dark:bg-slate-900">
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Clear All Filters */}
      <button
        type="button"
        onClick={handleClearFilters}
        className="w-full py-2.5 px-4 rounded-xl border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
      >
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loading ? (
          <ShopSkeleton />
        ) : (
          <div className="space-y-6">
            {/* Search Bar + Mobile Filter Toggle */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 pl-11 pr-10 py-3 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 shadow-2xs focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 shadow-2xs cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Filters</span>
              </button>
            </div>

            {/* Mobile Collapsible Filters */}
            {mobileFiltersOpen && (
              <div className="lg:hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    Filters
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {renderFilterControls()}
              </div>
            )}

            {/* Main Layout: Sidebar + Products Grid */}
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              {/* Desktop Left Sidebar Filters */}
              <aside className="hidden lg:block w-56 shrink-0 sticky top-6">
                {renderFilterControls()}
              </aside>

              {/* Right Content Area */}
              <div className="flex-1 w-full space-y-6">
                {/* Error State */}
                {error ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900/50 p-10 text-center shadow-xs">
                    <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mx-auto mb-3">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Unable to load products
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                      {error}
                    </p>
                    <button
                      type="button"
                      onClick={() => fetchProducts(debouncedSearch)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Retry
                    </button>
                  </div>
                ) : paginatedProducts.length === 0 ? (
                  /* Empty State */
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 text-center shadow-2xs">
                    <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto mb-4">
                      <PackageX className="w-7 h-7" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      No products found
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-5">
                      {hasActiveFilters
                        ? "We couldn't find any products matching your active filters. Try adjusting or clearing them."
                        : "There are currently no products available in the store."}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Clear All Filters
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Products Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                      {paginatedProducts.map((product) => {
                        const pid = product._id || product.id;
                        return (
                          <ProductCard
                            key={pid}
                            product={product}
                            isWishlisted={wishlistIds.has(pid)}
                            onAddToCart={handleAddToCart}
                            onToggleWishlist={handleToggleWishlist}
                          />
                        );
                      })}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-2 pt-4">
                        <button
                          type="button"
                          disabled={safePage === 1}
                          onClick={() =>
                            setCurrentPage((p) => Math.max(1, p - 1))
                          }
                          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          aria-label="Previous page"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        {[...Array(totalPages)].map((_, idx) => {
                          const pageNum = idx + 1;
                          const isCurrent = pageNum === safePage;
                          return (
                            <button
                              key={pageNum}
                              type="button"
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                                isCurrent
                                  ? "bg-indigo-600 text-white shadow-xs"
                                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          disabled={safePage === totalPages}
                          onClick={() =>
                            setCurrentPage((p) => Math.min(totalPages, p + 1))
                          }
                          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          aria-label="Next page"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

    </div>
  );
}