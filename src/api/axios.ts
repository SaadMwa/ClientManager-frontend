import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");

const API = axios.create({
    baseURL,
    withCredentials: true,
    headers: { "X-CSRF-Protection": "1" },
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || "");
    if (status === 401 && !/\/auth\/(login|register|logout)(\?|$)/.test(requestUrl)) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default API;
