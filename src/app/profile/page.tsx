"use client";

import React, { useState } from "react";
import {
  User, Settings, Bookmark, Clock, Heart, LogOut,
  ChevronRight, Check, Pencil, Trash2, Sparkles
} from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { Category } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/contexts/AuthUserContext";
import { signIn } from "next-auth/react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import Link from "next/link";
import {
  Flame, Globe, Cpu, TrendingUp, FlaskConical, Heart as HeartIcon,
  Clapperboard, Trophy, Landmark, Leaf, Users
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Flame, Globe, Cpu, TrendingUp, FlaskConical, Heart: HeartIcon,
  Clapperboard, Trophy, Landmark, Leaf, Users,
};

const AGE_GROUPS = [
  { label: "Under 18", value: 15 },
  { label: "18 – 24", value: 21 },
  { label: "25 – 34", value: 29 },
  { label: "35 – 49", value: 42 },
  { label: "50+", value: 55 },
];

export default function ProfilePage() {
  const { guestProfile, dbUser, isLoggedIn, isLoading, setOnboarding, saveInterests, saveAge, signOutUser, interests, bookmarkIds, readHistoryIds } = useAuthUser();
  const isLoaded = !isLoading;
  const displayProfile = isLoggedIn ? dbUser : guestProfile;
  const displayName = displayProfile?.name ?? "Reader";
  const displayAge = isLoggedIn ? dbUser?.age : guestProfile?.age;
  const createdAt = guestProfile?.createdAt ?? new Date().toISOString();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isLoaded) return null;

  if (!displayProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-3xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
          <User className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">No profile yet</h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-6 max-w-xs">
          Create a profile to personalize your news feed and save articles.
        </p>
        <Button onClick={() => setOnboarding(true)}>
          <Sparkles className="w-4 h-4" /> Create Profile
        </Button>
      </div>
    );
  }

  const currentInterests = interests;

  const handleSaveName = async () => {
    if (!nameInput.trim()) { setEditingName(false); return; }
    if (isLoggedIn) {
      await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameInput.trim() }),
      });
    } else if (guestProfile) {
      const { saveProfile } = await import("@/lib/userStore");
      saveProfile({ ...guestProfile, name: nameInput.trim() });
    }
    setEditingName(false);
  };

  const handleToggleInterest = async (cat: Category) => {
    const updated = currentInterests.includes(cat)
      ? currentInterests.filter(i => i !== cat)
      : [...currentInterests, cat];
    await saveInterests(updated);
  };

  const handleAgeChange = async (age: number) => {
    await saveAge(age);
  };

  const handleSignOut = () => {
    signOutUser();
    setShowDeleteConfirm(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile header */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-500/20">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  type="text"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter") handleSaveName();
                    if (e.key === "Escape") setEditingName(false);
                  }}
                  className="flex-1 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button size="sm" onClick={handleSaveName}>
                  <Check className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">{displayName}</h1>
                <button
                  onClick={() => { setNameInput(displayName); setEditingName(true); }}
                  className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">
              Member since {format(new Date(createdAt), "MMMM yyyy")}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100 dark:border-gray-800">
          {[
            { icon: Clock, label: "Read", value: readHistoryIds.length },
            { icon: Bookmark, label: "Saved", value: bookmarkIds.length },
            { icon: Heart, label: "Interests", value: currentInterests.length },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Icon className="w-4 h-4 text-gray-400" />
                <span className="text-lg font-bold text-gray-900 dark:text-white">{value}</span>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Age group */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-6">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-gray-400" /> Age Group
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {AGE_GROUPS.map(group => (
            <button
              key={group.value}
              onClick={() => handleAgeChange(group.value)}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all",
                displayAge === group.value
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
              )}
            >
              <span className={cn(
                "text-sm font-medium",
                displayAge === group.value
                  ? "text-blue-700 dark:text-blue-400"
                  : "text-gray-700 dark:text-gray-300"
              )}>
                {group.label}
              </span>
              {displayAge === group.value && (
                <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Interests */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-6">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gray-400" /> Your Interests
        </h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
          These categories appear higher in your personalized feed.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.filter(c => c.id !== "top").map(cat => {
            const Icon = ICON_MAP[cat.icon];
            const selected = currentInterests.includes(cat.id as import("@/lib/types").Category);
            return (
              <button
                key={cat.id}
                onClick={() => handleToggleInterest(cat.id)}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all",
                  selected
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                )}
              >
                {Icon && <Icon className={cn("w-4 h-4 flex-shrink-0", selected ? "text-blue-600" : cat.color)} />}
                <span className={cn(
                  "text-sm font-medium flex-1",
                  selected ? "text-blue-700 dark:text-blue-400" : "text-gray-700 dark:text-gray-300"
                )}>
                  {cat.label}
                </span>
                {selected && <Check className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick links */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        <Link href="/bookmarks">
          <div className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer border-b border-gray-50 dark:border-gray-800">
            <Bookmark className="w-4.5 h-4.5 text-gray-400" />
            <span className="flex-1 text-sm font-medium text-gray-700 dark:text-gray-300">Saved Articles</span>
            <div className="flex items-center gap-2">
              {bookmarkIds.length > 0 && (
                <span className="text-xs text-gray-400">{bookmarkIds.length}</span>
              )}
              <ChevronRight className="w-4 h-4 text-gray-300 dark:text-gray-600" />
            </div>
          </div>
        </Link>
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="w-full flex items-center gap-3 px-5 py-4 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
        >
          <Trash2 className="w-4.5 h-4.5 text-red-400" />
          <span className="text-sm font-medium text-red-500">Delete Profile & Data</span>
        </button>
      </div>

      {/* Delete confirm */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowDeleteConfirm(false)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Delete profile?</h3>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                This will erase your preferences, bookmarks, and reading history. This cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </Button>
              <Button variant="destructive" className="flex-1" onClick={handleSignOut}>
                <LogOut className="w-4 h-4" /> Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
