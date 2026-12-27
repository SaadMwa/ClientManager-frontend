import axios from "axios";

// In production always use the same-site "/api" path (rewritten to the backend by vercel.json),
// so the login cookie is first-party and not blocked. VITE_API_URL only applies to local development.
const baseURL = import.meta.env.DEV ? import.meta.env.VITE_API_URL || "http://localhost:5000/api" : "/api";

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
