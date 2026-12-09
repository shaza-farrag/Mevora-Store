import axios from "./axios";

export const PlaceOrder = (payload) => axios.post("/orders", payload);

export const GetMyOrders = (params) => axios.get("/orders/my", { params });

export const GetOrderById = (id) => axios.get(`/orders/my/${id}`);

export const CancelOrder = (id) => axios.put(`/orders/my/${id}/cancel`);