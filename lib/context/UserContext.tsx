"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { clientStore } from "@/lib/data/client-store";

export interface User {
  id: string;
  nickname: string;
  avatar: string;
  createdAt: string;
  daysActive: number;
}

interface UserContextType {
  user: User | null;
  loading: boolean;
  login: (nickname: string) => void;
  logout: () => void;
  isLoggedIn: boolean;
}

const UserContext = createContext<UserContextType>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
  isLoggedIn: false,
});

export function useUser() {
  return useContext(UserContext);
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 从 localStorage 恢复用户
  useEffect(() => {
    try {
      const stored = localStorage.getItem("glowdiary_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
      }
    } catch {}
    setLoading(false);
  }, []);

  const login = (nickname: string) => {
    const now = Date.now();
    const newUser: User = {
      id: `user-${now}`,
      nickname: nickname.trim(),
      avatar: "🌸",
      createdAt: new Date(now).toISOString(),
      daysActive: 1,
    };

    // 检查是否已存在同名用户
    try {
      const existing = localStorage.getItem(`glowdiary_user_${nickname}`);
      if (existing) {
        const parsed = JSON.parse(existing);
        parsed.daysActive = Math.floor((now - new Date(parsed.createdAt).getTime()) / 86400000) + 1;
        setUser(parsed);
        localStorage.setItem("glowdiary_user", JSON.stringify(parsed));
        return;
      }
    } catch {}

    localStorage.setItem("glowdiary_user", JSON.stringify(newUser));
    localStorage.setItem(`glowdiary_user_${nickname}`, JSON.stringify(newUser));
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("glowdiary_user");
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, loading, login, logout, isLoggedIn: !!user }}>
      {children}
    </UserContext.Provider>
  );
}
