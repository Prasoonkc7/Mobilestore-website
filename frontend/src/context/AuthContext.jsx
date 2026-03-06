import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { adminLogin, getProfile, loginUser, registerUser } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("mobilestore_token") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    setLoading(true);
    getProfile()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("mobilestore_token");
        setToken("");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    const result = await loginUser({ email, password });
    localStorage.setItem("mobilestore_token", result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };

  const loginAdmin = async (username, password) => {
    const result = await adminLogin({ username, password });
    localStorage.setItem("mobilestore_token", result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };

  const register = async (payload) => {
    const result = await registerUser(payload);
    localStorage.setItem("mobilestore_token", result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };

  const logout = () => {
    localStorage.removeItem("mobilestore_token");
    setToken("");
    setUser(null);
  };

  const value = useMemo(
    () => ({ token, user, loading, login, loginAdmin, register, logout, setUser }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
