import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token")
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    })

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Don't redirect for the session check: guests are allowed on public pages
        const isSessionCheck = error.config?.url?.includes("/auth/me");
        if (error.response?.status === 401 && !isSessionCheck) {
            localStorage.removeItem("token");
            if (!window.location.pathname.startsWith("/login")) {
                window.history.replaceState(null, "", "/login");
            }
        }
        return Promise.reject(error);
    })

export default api;