import React, { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "wouter";

type UserRole = "student" | "admin";
type UserStatus = "setup" | "pending" | "payment" | "active";

interface User {
  email: string;
  role: UserRole;
  status: UserStatus;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string) => Promise<void>;
  verifyOtp: (code: string) => Promise<boolean>;
  logout: () => void;
  updateStatus: (status: UserStatus) => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tempEmail, setTempEmail] = useState<string>("");
  const [, setLocation] = useLocation();

  // Persist mock auth
  useEffect(() => {
    const saved = localStorage.getItem("nexus_user");
    if (saved) {
      setUser(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem("nexus_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("nexus_user");
    }
  }, [user]);

  const login = async (email: string) => {
    setTempEmail(email);
    // Mock network delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
  };

  const verifyOtp = async (code: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (code === "123456") {
      const role = tempEmail.includes("admin") ? "admin" : "student";
      const newUser: User = {
        email: tempEmail,
        role,
        status: role === "admin" ? "active" : "setup",
      };
      setUser(newUser);
      setLocation(role === "admin" ? "/admin" : "/portal");
      return true;
    }
    return false;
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

  const updateUser = (data: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...data });
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, verifyOtp, logout, updateStatus, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
