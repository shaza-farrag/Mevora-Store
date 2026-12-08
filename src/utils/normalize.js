// The backend response shape isn't documented, so these helpers accept the common variants.
// If your API uses something different, only this file needs to change.

/** Find an array in a response: the data itself, a known key, or the first array nested 2 levels deep. */
export const findList = (data, keys = []) => {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  for (const k of keys) {
    if (Array.isArray(data[k])) return data[k];
  }
  for (const v of Object.values(data)) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === "object") {
      for (const k of keys) {
        if (Array.isArray(v[k])) return v[k];
      }
      const nested = Object.values(v).find(Array.isArray);
      if (nested) return nested;
    }
  }
  return [];
};

export const toProducts = (data) =>
  findList(data, ["products", "items", "docs", "results", "data"]);

/** Cart / wishlist entries may wrap the product ({ product: {...}, quantity }) – count entries either way. */
export const toCartItems = (data) => findList(data, ["items", "cartItems", "products"]);
export const toWishlistItems = (data) => findList(data, ["items", "products", "wishlist"]);

const firstImage = (p) => {
  const img = p.images?.[0] ?? p.image ?? p.thumbnail ?? p.imageUrl ?? p.photo;
  return typeof img === "string" ? img : img?.url ?? img?.secure_url ?? null;
};

export const normalizeProduct = (p) => {
  const src = p?.product && typeof p.product === "object" ? p.product : p ?? {};
  const price = Number(src.finalPrice ?? src.salePrice ?? src.price);
  return {
    id: src._id ?? src.id,
    name: src.name ?? src.title ?? "Product",
    price: Number.isFinite(price) ? price : null,
    image: firstImage(src),
  };
};

export const getUserName = (user) =>
  user?.username ||
  user?.name ||
  user?.fullName ||
  [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
  user?.email?.split("@")[0] ||
  "Account";
