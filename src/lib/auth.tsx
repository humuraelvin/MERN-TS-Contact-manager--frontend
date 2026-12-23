/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";
import { DEMO_MODE } from "./config";
import { demoApi, demoExtras } from "./demo-api";
import type { Credentials, RegisterInput, Role, Session, User } from "./types";

const SESSION_KEY = "contacts-manager:session";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (c: Credentials) => Promise<void>;
  register: (r: RegisterInput) => Promise<void>;
  continueAsDemo: (role?: Role) => Promise<void>;
  switchRole: (role: Role) => Promise<void>;
  logout: () => void;
  resetDemo: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

const readSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => readSession());
  const [loading, setLoading] = useState(true);

  // Validate the stored session once on boot.
  useEffect(() => {
    let cancelled = false;
    const stored = readSession();
    if (!stored) {
      setLoading(false);
      return;
    }
    api
      .me(stored.token)
      .then((user) => {
        if (!cancelled) setSession({ token: stored.token, user });
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(SESSION_KEY);
          setSession(null);
        }
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const commit = useCallback((s: Session | null) => {
    setSession(s);
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  }, []);

  const login = useCallback(async (c: Credentials) => commit(await api.login(c)), [commit]);
  const register = useCallback(async (r: RegisterInput) => commit(await api.register(r)), [commit]);

  const continueAsDemo = useCallback(
    async (role: Role = "user") => {
      const email = role === "admin" ? "admin@contacts.app" : "demo@contacts.app";
      commit(await demoApi.login({ email, password: "demo" }));
    },
    [commit],
  );

  const switchRole = useCallback(
    async (role: Role) => {
      if (!session) return;
      const user = DEMO_MODE
        ? await demoExtras.switchRole(session.token, role)
        : await api.setUserRole(session.token, session.user.id, role);
      commit({ token: session.token, user });
    },
    [session, commit],
  );

  const logout = useCallback(() => commit(null), [commit]);

  const resetDemo = useCallback(() => {
    demoExtras.reset();
    commit(null);
  }, [commit]);

  const value = useMemo<AuthState>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      loading,
      login,
      register,
      continueAsDemo,
      switchRole,
      logout,
      resetDemo,
    }),
    [session, loading, login, register, continueAsDemo, switchRole, logout, resetDemo],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
