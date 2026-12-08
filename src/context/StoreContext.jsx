import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "./useAuth";
import { GetMyCart } from "../api/cart.api.jsx";
import { GetMyWishlist } from "../api/wishlist.api.jsx";
import { toCartItems, toWishlistItems } from "../utils/normalize.js";

const StoreContext = createContext(null);

/** Holds the header badge counts (cart + wishlist). Call refreshCounts() after add/remove. */
export const StoreProvider = ({ children }) => {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ cart: 0, wishlist: 0 });

  const refreshCounts = useCallback(async () => {
    if (!user) {
      setCounts({ cart: 0, wishlist: 0 });
      return;
    }
    const [cartRes, wishRes] = await Promise.allSettled([GetMyCart(), GetMyWishlist()]);

    const cartItems =
      cartRes.status === "fulfilled" ? toCartItems(cartRes.value?.data) : [];
    const wishItems =
      wishRes.status === "fulfilled" ? toWishlistItems(wishRes.value?.data) : [];

    setCounts({ cart: cartItems.length, wishlist: wishItems.length });
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshCounts();
  }, [refreshCounts]);

  const value = useMemo(
    () => ({ cartCount: counts.cart, wishlistCount: counts.wishlist, refreshCounts }),
    [counts, refreshCounts]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export default StoreContext;
