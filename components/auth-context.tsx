"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { auth } from "@/lib/api";

interface User {
  id: number;
  name: string;
  email: string;
  onboarding_completed: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  loginAsGuest: () => Promise<User>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auth.me()
      .then((data) => { setUser(data.user); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const data = await auth.login(email, password);
    setUser(data.user);
    return data.user;
  };

  const register = async (name: string, email: string, password: string) => {
    const data = await auth.register(name, email, password);
    setUser(data.user);
    return data.user;
  };

  const loginAsGuest = async () => {
    const data = await auth.guest();
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await auth.logout();
    setUser(null);
  };

  const completeOnboarding = async () => {
    await auth.completeOnboarding();
    setUser((prev) => prev ? { ...prev, onboarding_completed: true } : prev);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginAsGuest, logout, completeOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
