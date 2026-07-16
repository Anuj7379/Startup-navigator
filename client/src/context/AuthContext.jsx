import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { authApi } from "../api/endpoints";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("sn_token")));

  useEffect(() => {
    const token = localStorage.getItem("sn_token");
    if (!token) return;
    authApi
      .me()
      .then(({ user: profile }) => setUser(profile))
      .catch(() => localStorage.removeItem("sn_token"))
      .finally(() => setLoading(false));
  }, []);

  const login = async (payload) => {
    const data = await authApi.login(payload);
    localStorage.setItem("sn_token", data.token);
    setUser(data.user);
    toast.success("Welcome back");
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    if (data.token) {
      localStorage.setItem("sn_token", data.token);
      setUser(data.user);
    }
    toast.success(data.message || "Account created");
    return data;
  };

  const logout = () => {
    localStorage.removeItem("sn_token");
    setUser(null);
    toast.success("Signed out");
  };

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
