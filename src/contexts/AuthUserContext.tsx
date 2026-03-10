"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Category } from "@/lib/types";
import {
  getProfile, saveProfile, createProfile,
  markArticleRead, toggleBookmark, isBookmarked, deleteProfile
} from "@/lib/userStore";
import { UserProfile } from "@/lib/types";

interface DBBookmark {
  articleId: string;
  title: string;
  url: string;
  imageUrl?: string;
  source: string;
  category: string;
}

interface AuthUserContextValue {
  // Auth state
  isLoggedIn: boolean;
  isLoading: boolean;
  dbUser: { id: string; name?: string | null; email?: string | null; image?: string | null; age?: number; onboarded?: boolean } | null;

  // Guest profile (localStorage)
  guestProfile: UserProfile | null;

  // Shared derived state
  displayName: string;
  displayImage: string | null;
  interests: Category[];
  bookmarkIds: string[];
  readHistoryIds: string[];
  isOnboarding: boolean;
  setOnboarding: (v: boolean) => void;

  // Actions (work for both guest and logged-in)
  markRead: (articleId: string) => void;
  toggleSave: (article: { id: string; title: string; url: string; imageUrl?: string; source: { name: string }; category: string }) => Promise<boolean>;
  checkBookmarked: (articleId: string) => boolean;
  saveInterests: (categories: Category[]) => Promise<void>;
  saveAge: (age: number) => Promise<void>;
  createGuestProfile: (name: string, age?: number, interests?: Category[]) => void;
  signOutUser: () => void;
}

const AuthUserContext = createContext<AuthUserContextValue | null>(null);

export function AuthUserProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";
  const isLoading = status === "loading";

  // DB-backed state (logged in users)
  const [dbInterests, setDbInterests] = useState<Category[]>([]);
  const [dbBookmarks, setDbBookmarks] = useState<DBBookmark[]>([]);
  const [dbHistory, setDbHistory] = useState<string[]>([]);
  const [dbFetched, setDbFetched] = useState(false);

  // Guest state (localStorage)
  const [guestProfile, setGuestProfile] = useState<UserProfile | null>(null);
  const [guestLoaded, setGuestLoaded] = useState(false);
  const [isOnboarding, setIsOnboarding] = useState(false);

  // Load guest profile from localStorage on mount
  useEffect(() => {
    const stored = getProfile();
    setGuestProfile(stored);
    setGuestLoaded(true);
  }, []);

  // Load DB data when logged in
  useEffect(() => {
    if (!isLoggedIn || dbFetched) return;
    const fetchAll = async () => {
      try {
        const [profileRes, interestsRes, bookmarksRes, historyRes] = await Promise.all([
          fetch("/api/user/profile"),
          fetch("/api/user/interests"),
          fetch("/api/user/bookmarks"),
          fetch("/api/user/history"),
        ]);
        if (interestsRes.ok) setDbInterests(await interestsRes.json());
        if (bookmarksRes.ok) setDbBookmarks(await bookmarksRes.json());
        if (historyRes.ok) setDbHistory(await historyRes.json());
        if (profileRes.ok) {
          const profile = await profileRes.json();
          if (!profile.onboarded) setIsOnboarding(true);
        }
        setDbFetched(true);
      } catch {
        setDbFetched(true);
      }
    };
    fetchAll();
  }, [isLoggedIn, dbFetched]);

  // Reset DB state on logout
  useEffect(() => {
    if (status === "unauthenticated") {
      setDbInterests([]);
      setDbBookmarks([]);
      setDbHistory([]);
      setDbFetched(false);
    }
  }, [status]);

  // ── Derived values ─────────────────────────────────────────────
  const interests = isLoggedIn ? dbInterests : (guestProfile?.interests ?? []);
  const bookmarkIds = isLoggedIn
    ? dbBookmarks.map((b) => b.articleId)
    : (guestProfile?.bookmarks ?? []);
  const readHistoryIds = isLoggedIn ? dbHistory : (guestProfile?.readHistory ?? []);

  const displayName = isLoggedIn
    ? (session?.user?.name ?? "Reader")
    : (guestProfile?.name ?? "Guest");
  const displayImage = isLoggedIn ? (session?.user?.image ?? null) : null;

  const dbUser = isLoggedIn && session?.user
    ? {
        id: (session.user as typeof session.user & { id?: string }).id ?? "",
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        age: (session.user as typeof session.user & { age?: number }).age,
        onboarded: (session.user as typeof session.user & { onboarded?: boolean }).onboarded,
      }
    : null;

  // ── Actions ────────────────────────────────────────────────────
  const markRead = useCallback((articleId: string) => {
    if (isLoggedIn) {
      setDbHistory(prev => prev.includes(articleId) ? prev : [articleId, ...prev]);
      fetch("/api/user/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId }),
      }).catch(() => {});
    } else {
      markArticleRead(articleId);
      setGuestProfile(prev => {
        if (!prev) return prev;
        if (prev.readHistory.includes(articleId)) return prev;
        return { ...prev, readHistory: [articleId, ...prev.readHistory].slice(0, 500) };
      });
    }
  }, [isLoggedIn]);

  const toggleSave = useCallback(async (article: {
    id: string; title: string; url: string; imageUrl?: string;
    source: { name: string }; category: string;
  }): Promise<boolean> => {
    if (isLoggedIn) {
      const alreadySaved = dbBookmarks.some(b => b.articleId === article.id);
      if (alreadySaved) {
        setDbBookmarks(prev => prev.filter(b => b.articleId !== article.id));
        await fetch("/api/user/bookmarks", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ articleId: article.id }),
        });
        return false;
      } else {
        const newBm: DBBookmark = {
          articleId: article.id, title: article.title,
          url: article.url, imageUrl: article.imageUrl,
          source: article.source.name, category: article.category,
        };
        setDbBookmarks(prev => [newBm, ...prev]);
        await fetch("/api/user/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ articleId: article.id, title: article.title, url: article.url, imageUrl: article.imageUrl, source: article.source.name, category: article.category }),
        });
        return true;
      }
    } else {
      const result = toggleBookmark(article.id);
      setGuestProfile(prev => {
        if (!prev) return prev;
        const bookmarks = result
          ? [article.id, ...prev.bookmarks]
          : prev.bookmarks.filter(id => id !== article.id);
        return { ...prev, bookmarks };
      });
      return result;
    }
  }, [isLoggedIn, dbBookmarks]);

  const checkBookmarked = useCallback((articleId: string): boolean => {
    if (isLoggedIn) return dbBookmarks.some(b => b.articleId === articleId);
    return isBookmarked(articleId);
  }, [isLoggedIn, dbBookmarks]);

  const saveInterests = useCallback(async (categories: Category[]) => {
    if (isLoggedIn) {
      setDbInterests(categories);
      await fetch("/api/user/interests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categories }),
      });
    } else {
      setGuestProfile(prev => {
        const updated = prev
          ? { ...prev, interests: categories }
          : createProfile("Guest", undefined, categories);
        saveProfile(updated);
        return updated;
      });
    }
  }, [isLoggedIn]);

  const saveAge = useCallback(async (age: number) => {
    if (isLoggedIn) {
      await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age }),
      });
    } else {
      setGuestProfile(prev => {
        if (!prev) return prev;
        const updated = { ...prev, age };
        saveProfile(updated);
        return updated;
      });
    }
  }, [isLoggedIn]);

  const createGuestProfile = useCallback((name: string, age?: number, interests?: Category[]) => {
    const p = createProfile(name, age, interests);
    setGuestProfile(p);
    setIsOnboarding(false);
  }, []);

  const signOutUser = useCallback(() => {
    deleteProfile();
    setGuestProfile(null);
  }, []);

  return (
    <AuthUserContext.Provider value={{
      isLoggedIn,
      isLoading,
      dbUser,
      guestProfile,
      displayName,
      displayImage,
      interests,
      bookmarkIds,
      readHistoryIds,
      isOnboarding,
      setOnboarding: setIsOnboarding,
      markRead,
      toggleSave,
      checkBookmarked,
      saveInterests,
      saveAge,
      createGuestProfile,
      signOutUser,
    }}>
      {children}
    </AuthUserContext.Provider>
  );
}

export function useAuthUser() {
  const ctx = useContext(AuthUserContext);
  if (!ctx) throw new Error("useAuthUser must be used within AuthUserProvider");
  return ctx;
}
