import axios from "./axios";

export const GetProducts = (params) => axios.get("/products", { params });

export const SearchProducts = (params) => axios.get("/products/search", { params });

export const GetProductById = (id) => axios.get(`/products/${id}`);