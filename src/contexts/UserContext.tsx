"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { UserProfile, Category } from "@/lib/types";
import {
  getProfile,
  saveProfile,
  createProfile,
  markArticleRead,
  toggleBookmark,
  isBookmarked,
  deleteProfile,
} from "@/lib/userStore";

interface UserContextValue {
  profile: UserProfile | null;
  isLoaded: boolean;
  isOnboarding: boolean;
  setOnboarding: (v: boolean) => void;
  createUserProfile: (name: string, age?: number, interests?: Category[]) => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  markRead: (articleId: string) => void;
  toggleSave: (articleId: string) => boolean;
  checkBookmarked: (articleId: string) => boolean;
  signOut: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isOnboarding, setIsOnboarding] = useState(false);

  useEffect(() => {
    const stored = getProfile();
    setProfile(stored);
    setIsLoaded(true);
  }, []);

  const createUserProfile = useCallback((name: string, age?: number, interests?: Category[]) => {
    const p = createProfile(name, age, interests);
    setProfile(p);
    setIsOnboarding(false);
  }, []);

  const updateUserProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      saveProfile(updated);
      return updated;
    });
  }, []);

  const markRead = useCallback((articleId: string) => {
    markArticleRead(articleId);
    setProfile(prev => {
      if (!prev) return prev;
      if (prev.readHistory.includes(articleId)) return prev;
      return { ...prev, readHistory: [articleId, ...prev.readHistory].slice(0, 500) };
    });
  }, []);

  const toggleSave = useCallback((articleId: string): boolean => {
    const result = toggleBookmark(articleId);
    setProfile(prev => {
      if (!prev) return prev;
      const bookmarks = result
        ? [articleId, ...prev.bookmarks]
        : prev.bookmarks.filter(id => id !== articleId);
      return { ...prev, bookmarks };
    });
    return result;
  }, []);

  const checkBookmarked = useCallback((articleId: string): boolean => {
    return isBookmarked(articleId);
  }, []);

  const signOut = useCallback(() => {
    deleteProfile();
    setProfile(null);
  }, []);

  return (
    <UserContext.Provider value={{
      profile,
      isLoaded,
      isOnboarding,
      setOnboarding: setIsOnboarding,
      createUserProfile,
      updateUserProfile,
      markRead,
      toggleSave,
      checkBookmarked,
      signOut,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
