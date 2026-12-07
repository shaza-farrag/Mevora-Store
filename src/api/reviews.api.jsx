import axios from "axios";


export const GetReviews = (params) => axios.get("/products/{id}/reviews", { params });

export const AddReview = (payload) => axios.post("/products/{id}/reviews", payload);

export const DeleteReview = (productId, reviewId) => axios.delete(`/products/${productId}/reviews/${reviewId}`);