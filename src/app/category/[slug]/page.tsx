"use client";

import React, { useState } from "react";
import { use } from "react";
import { notFound } from "next/navigation";
import { LayoutGrid, List, Zap, TrendingUp, Sparkles } from "lucide-react";
import { Category } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";
import { NewsFeed } from "@/components/NewsFeed";
import { cn } from "@/lib/utils";
import { useAuthUser } from "@/contexts/AuthUserContext";
import {
  Flame, Globe, Cpu, TrendingUp as TrendingUpIcon, FlaskConical, Heart,
  Clapperboard, Trophy, Landmark, Leaf, Users
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Flame, Globe, Cpu, TrendingUp: TrendingUpIcon, FlaskConical, Heart,
  Clapperboard, Trophy, Landmark, Leaf, Users,
};

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { isLoggedIn: profile } = useAuthUser();
  const [sortBy, setSortBy] = useState<"latest" | "trending" | "personalized">("latest");
  const [layout, setLayout] = useState<"grid" | "list">("grid");

  const category = CATEGORIES.find(c => c.id === slug);
  if (!category) notFound();

  const Icon = ICON_MAP[category.icon];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center",
          "bg-gray-100 dark:bg-gray-800"
        )}>
          {Icon && <Icon className={cn("w-6 h-6", category.color)} />}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{category.label}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{category.description}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          <button
            onClick={() => setSortBy("latest")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
              sortBy === "latest"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-500 dark:text-gray-400"
            )}
          >
            <Zap className="w-3.5 h-3.5" /> Latest
          </button>
          <button
            onClick={() => setSortBy("trending")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
              sortBy === "trending"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-500 dark:text-gray-400"
            )}
          >
            <TrendingUp className="w-3.5 h-3.5" /> Trending
          </button>
          {profile && (
            <button
              onClick={() => setSortBy("personalized")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                sortBy === "personalized"
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400"
              )}
            >
              <Sparkles className="w-3.5 h-3.5" /> For You
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          <button
            onClick={() => setLayout("grid")}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              layout === "grid"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-400"
            )}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayout("list")}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              layout === "list"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-400"
            )}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      <NewsFeed
        key={`${slug}-${sortBy}`}
        category={slug as Category}
        sortBy={sortBy}
        layout={layout}
      />
    </div>
  );
}
