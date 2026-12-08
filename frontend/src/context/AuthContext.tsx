import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api } from "../api/client";
import type { User } from "../types";

interface AuthState {
  token: string | null;
  user: User | null;
}

interface AuthContextValue {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<User>;
  register: (payload: { name: string; email: string; password: string }) => Promise<User>;
  logout: () => void;
}

const STORAGE_KEY = "skillnest_auth";
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AuthState) : { token: null, user: null };
    } catch {
      return { token: null, user: null };
    }
  });
  const [loading, setLoading] = useState<boolean>(Boolean(auth.token));

  const saveAuth = useCallback((token: string | null, user: User | null) => {
    const next: AuthState = { token, user };
    setAuth(next);
    if (token && user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    saveAuth(null, null);
  }, [saveAuth]);

  useEffect(() => {
    if (!auth.token) {
      setLoading(false);
      return;
    }
    const activeToken = auth.token;
    let active = true;
    api
      .me(activeToken)
      .then((res) => {
        if (active) {
          saveAuth(activeToken, res.data.user);
        }
      })
      .catch(() => {
        if (active) {
          logout();
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [auth.token, logout, saveAuth]);

  const login = async (credentials: { email: string; password: string }): Promise<User> => {
    const res = await api.login(credentials);
    saveAuth(res.data.token, res.data.user);
    return res.data.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
  }): Promise<User> => {
    const res = await api.register(payload);
    saveAuth(res.data.token, res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        token: auth.token,
        user: auth.user,
        isAuthenticated: Boolean(auth.token && auth.user),
        isAdmin: auth.user?.role === "admin",
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
