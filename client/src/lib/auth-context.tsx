import React, { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type UserRole = "student" | "admin";
type UserStatus = "setup" | "pending" | "payment" | "active" | "rejected";

interface User {
  id: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  name?: string | null;
  age?: number | null;
  interest?: string | null;
  paymentCode?: string | null;
  paymentConfirmed?: boolean | null;
  paymentDate?: string | null;
  activeUntil?: string | null;
  accountFor?: string | null;
  parentName?: string | null;
  parentContact?: string | null;
  childName?: string | null;
  childAge?: number | null;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refetchUser: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function apiRequest(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(data.message || "Request failed");
  }
  return res.json();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: user, isLoading, refetch } = useQuery<User | null>({
    queryKey: ["auth-user"],
    queryFn: async () => {
      try {
        return await apiRequest("/api/auth/me");
      } catch {
        return null;
      }
    },
    staleTime: Infinity,
    retry: false,
  });

  const login = async (username: string, password: string) => {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    queryClient.setQueryData(["auth-user"], data);
    setLocation(data.role === "admin" ? "/admin" : "/portal");
  };

  const register = async (username: string, password: string) => {
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    queryClient.setQueryData(["auth-user"], data);
    setLocation("/portal");
  };

  const logout = async () => {
    await apiRequest("/api/auth/logout", { method: "POST" });
    queryClient.setQueryData(["auth-user"], null);
    setLocation("/");
  };

  const refetchUser = () => {
    refetch();
  };

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading, login, register, logout, refetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
