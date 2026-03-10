"use client";

import { UserProfile, Category } from "./types";
import { generateId } from "./utils";

const STORAGE_KEY = "newswave_profile";

export function getProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function createProfile(name: string, age?: number, interests?: Category[]): UserProfile {
  const profile: UserProfile = {
    id: generateId(),
    name,
    age,
    interests: interests || [],
    readHistory: [],
    savedArticles: [],
    bookmarks: [],
    createdAt: new Date().toISOString(),
  };
  saveProfile(profile);
  return profile;
}

export function updateProfile(updates: Partial<UserProfile>): UserProfile | null {
  const profile = getProfile();
  if (!profile) return null;
  const updated = { ...profile, ...updates };
  saveProfile(updated);
  return updated;
}

export function markArticleRead(articleId: string): void {
  const profile = getProfile();
  if (!profile) return;
  if (!profile.readHistory.includes(articleId)) {
    profile.readHistory = [articleId, ...profile.readHistory].slice(0, 500);
    saveProfile(profile);
  }
}

export function toggleBookmark(articleId: string): boolean {
  const profile = getProfile();
  if (!profile) return false;
  const isBookmarked = profile.bookmarks.includes(articleId);
  if (isBookmarked) {
    profile.bookmarks = profile.bookmarks.filter(id => id !== articleId);
  } else {
    profile.bookmarks = [articleId, ...profile.bookmarks];
  }
  saveProfile(profile);
  return !isBookmarked;
}

export function isBookmarked(articleId: string): boolean {
  const profile = getProfile();
  if (!profile) return false;
  return profile.bookmarks.includes(articleId);
}

export function addInterest(category: Category): void {
  const profile = getProfile();
  if (!profile) return;
  if (!profile.interests.includes(category)) {
    profile.interests = [...profile.interests, category];
    saveProfile(profile);
  }
}

export function removeInterest(category: Category): void {
  const profile = getProfile();
  if (!profile) return;
  profile.interests = profile.interests.filter(i => i !== category);
  saveProfile(profile);
}

export function deleteProfile(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
