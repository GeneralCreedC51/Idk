import React, { createContext, useContext, useState } from "react";
import { useLocation } from "wouter";

type UserRole = "student" | "admin";
type UserStatus = "setup" | "pending" | "payment" | "active";

interface User {
  role: UserRole;
  status: UserStatus;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  demoLogin: (role: UserRole) => void;
  logout: () => void;
  updateStatus: (status: UserStatus) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [, setLocation] = useLocation();

  // No persistence (localStorage) as requested - refresh resets to intro

  const demoLogin = (role: UserRole) => {
    const newUser: User = {
      role,
      status: role === "admin" ? "active" : "setup",
    };
    setUser(newUser);
    setLocation(role === "admin" ? "/admin" : "/portal");
  };

  const logout = () => {
    setUser(null);
    setLocation("/");
  };

  const updateStatus = (status: UserStatus) => {
    if (user) {
      setUser({ ...user, status });
    }
  };

  return (
    <AuthContext.Provider value={{ user, demoLogin, logout, updateStatus }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
