import axios from "./axios";

export const GetMyCart = () => axios.get("/carts");

export const AddToCart = (payload) => axios.post("/carts/items", payload);

export const UpdateItemQuantity = (itemId, payload) => axios.put(`/carts/items/${itemId}`, payload);

export const RemoveItemFromCart = (itemId) => axios.delete(`/carts/items/${itemId}`);

export const ApplyCoupon = (payload) => axios.post("/carts/coupon", payload);

export const RemoveCoupon = () => axios.delete("/carts/coupon");

export const ClearCart = () => axios.delete("/carts/clear");  