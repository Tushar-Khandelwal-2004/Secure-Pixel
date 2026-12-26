"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, refreshAccessToken, setAccessToken, setOnUnauthorized } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

const USER_CACHE_KEY = "spxl_user_profile";

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  signOut: (allDevices?: boolean) => Promise<void>;
  setUser: (user: UserProfile | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readCachedUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(USER_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

function writeCachedUser(user: UserProfile | null) {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    } else {
      window.sessionStorage.removeItem(USER_CACHE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const setUser = useCallback((next: UserProfile | null) => {
    setUserState(next);
    writeCachedUser(next);
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setIsAuthenticated(false);
    setUser(null);
  }, [setUser]);

  useEffect(() => {
    setOnUnauthorized(clearSession);
    return () => setOnUnauthorized(null);
  }, [clearSession]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await refreshAccessToken();
      if (cancelled) return;
      if (token) {
        setIsAuthenticated(true);
        setUserState(readCachedUser());
      } else {
        setIsAuthenticated(false);
        writeCachedUser(null);
      }
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(
    async (email: string, password: string): Promise<UserProfile> => {
      const res = await api.signin({ email, password });
      setAccessToken(res.accessToken);
      setIsAuthenticated(true);
      setUser(res.user);
      return res.user;
    },
    [setUser]
  );

  const signOut = useCallback(
    async (allDevices = false) => {
      try {
        await api.signout(allDevices);
      } finally {
        clearSession();
      }
    },
    [clearSession]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        signIn,
        signOut,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
