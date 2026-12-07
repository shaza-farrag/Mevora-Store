import api from "./axios";

export const Login = (payload) => api.post("/auth/login", payload);

export const Register = (payload) => api.post("/auth/register/send-otp", payload);

export const VerifyOtp = (payload) => api.post("/auth/register/verify-otp", payload);

export const Logout = () => api.post("/auth/logout");

export const ForgetPassword = (payload) => api.post("/auth/forget-password/send-otp", payload);

export const VerifyForgetPasswordOtp = (payload) => api.post("/auth/forget-password/verify-otp", payload);

export const GetMe = () => api.get("/auth/me");
