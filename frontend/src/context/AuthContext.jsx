import { createContext, useContext, useState } from "react";
import { apiFetch } from "../config/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem("cleanwave_admin_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = async (email, password) => {
    const res = await apiFetch("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem("cleanwave_admin_token", res.token);
    localStorage.setItem("cleanwave_admin_user", JSON.stringify(res.admin));
    setAdmin(res.admin);
    return res.admin;
  };

  const logout = () => {
    localStorage.removeItem("cleanwave_admin_token");
    localStorage.removeItem("cleanwave_admin_user");
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, login, logout, isAuthenticated: !!admin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
