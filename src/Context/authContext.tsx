import { useEffect, useState } from "react";
import API from "../api/axios";
import { getApiErrorMessage } from "../utils/apiError";
import { AuthContext, type User } from "./authCore";
const AUTH_USER_KEY = "auth_user";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const login = (nextUser: User) => {
    setUser(nextUser);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    setLoading(false);
  };

  const logout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      setUser(null);
      localStorage.removeItem(AUTH_USER_KEY);
      setLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await API.get("/auth/me");
      setUser(res.data);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.data));
    } catch (error: unknown) {
      const message = getApiErrorMessage(error, "Auth bootstrap failed");
      if (message !== "Not authorized" && message !== "Not authorized, token failed") {
        console.error("Auth bootstrap failed");
      }
      setUser(null);
      localStorage.removeItem(AUTH_USER_KEY);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUser();
  }, []);

  useEffect(() => {
    const clearExpiredSession = () => {
      setUser(null);
      localStorage.removeItem(AUTH_USER_KEY);
    };
    window.addEventListener("auth:unauthorized", clearExpiredSession);
    return () => window.removeEventListener("auth:unauthorized", clearExpiredSession);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};
