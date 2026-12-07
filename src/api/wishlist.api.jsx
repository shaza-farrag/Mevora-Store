import axios from "axios";

export const AddToWishlist = (payload) => axios.post("/wishlists/add/{productId}", payload);

export const RemoveFromWishlist = (productId) => axios.delete(`/wishlists/remove/${productId}`);

export const GetMyWishlist = () => axios.get("/wishlists/my");

export const ClearWishlist = () => axios.delete("/wishlists/clear");