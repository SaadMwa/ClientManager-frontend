import { useEffect, useState } from "react";
import API from "../api/axios";
import { getApiErrorMessage } from "../utils/apiError";
import { AuthContext, type User } from "./authCore";
const AUTH_USER_KEY = "auth_user";
const AUTH_TOKEN_KEY = "auth_token";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const login = (nextUser: User, token?: string) => {
    setUser(nextUser);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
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
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setLoading(false);
    }
  };

  const fetchUser = async () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      setUser(null);
      localStorage.removeItem(AUTH_USER_KEY);
      setLoading(false);
      return;
    }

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
      localStorage.removeItem(AUTH_TOKEN_KEY);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};
