"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Zap, TrendingUp, LayoutGrid, List, RefreshCw } from "lucide-react";
import { Article, Category } from "@/lib/types";
import { getMockArticles } from "@/lib/newsService";
import { cacheArticles } from "@/lib/articleCache";
import { ArticleCard } from "@/components/ArticleCard";
import { CategoryTabs } from "@/components/CategoryTabs";
import { TrendingSection } from "@/components/TrendingSection";
import { NewsFeed } from "@/components/NewsFeed";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/contexts/AuthUserContext";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const { guestProfile: profile, isLoggedIn, setOnboarding } = useAuthUser();
  const [activeCategory, setActiveCategory] = useState<Category>("top");
  const [sortBy, setSortBy] = useState<"latest" | "trending" | "personalized">("latest");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [heroArticles, setHeroArticles] = useState<Article[]>([]);
  const [trendingArticles, setTrendingArticles] = useState<Article[]>([]);
  const [feedKey, setFeedKey] = useState(0);

  useEffect(() => {
    const heroes = getMockArticles("top", 3);
    setHeroArticles(heroes);
    cacheArticles(heroes);
    const trending = getMockArticles("top", 8);
    trending.forEach(a => { a.trending = true; });
    setTrendingArticles(trending);
    cacheArticles(trending);
  }, []);

  useEffect(() => {
    if (profile && profile.interests.length > 0 && sortBy === "latest") {
      setSortBy("personalized");
    }
  }, [profile]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-6">
      {/* Hero greeting */}
      <div className="flex items-start justify-between gap-4">
        <div>
          {profile ? (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {greeting()}, {profile.name.split(" ")[0]} 👋
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Here's what's happening around the world today.
              </p>
            </div>
          ) : (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Zap className="w-6 h-6 text-blue-600 fill-blue-600" />
                NewsWave
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Global news, intelligently curated.{" "}
                <button
                  onClick={() => setOnboarding(true)}
                  className="text-blue-600 hover:underline font-medium"
                >
                  Personalize your feed →
                </button>
              </p>
            </div>
          )}
        </div>
        <button
          onClick={() => setFeedKey(k => k + 1)}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
          title="Refresh feed"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Hero cards */}
      {heroArticles.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <ArticleCard article={heroArticles[0]} variant="hero" />
          </div>
          <div className="flex flex-col gap-4">
            {heroArticles.slice(1, 3).map(article => (
              <ArticleCard key={article.id} article={article} variant="horizontal" />
            ))}
          </div>
        </div>
      )}

      {/* Category tabs */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-3 -mx-1">
        <CategoryTabs active={activeCategory} onChange={setActiveCategory} />
      </div>

      {/* Feed controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          <button
            onClick={() => setSortBy("latest")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
              sortBy === "latest"
                ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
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
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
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
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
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
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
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
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            )}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          <NewsFeed
            key={`${activeCategory}-${sortBy}-${feedKey}`}
            category={activeCategory}
            sortBy={sortBy}
            layout={layout}
          />
        </div>

        {/* Right sidebar: trending */}
        <div className="hidden xl:block w-72 flex-shrink-0 space-y-4">
          <TrendingSection articles={trendingArticles} />

          {/* Sources */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Top Sources</h3>
            <div className="flex flex-wrap gap-2">
              {["Reuters", "Bloomberg", "BBC", "AP News", "The Guardian", "Al Jazeera", "NYT", "WSJ", "FT", "Wired", "TechCrunch", "Nature"].map(src => (
                <span
                  key={src}
                  className="text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer transition-colors"
                >
                  {src}
                </span>
              ))}
            </div>
          </div>

          {/* Personalization CTA */}
          {!profile && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/30 p-4">
              <Sparkles className="w-5 h-5 text-blue-600 mb-2" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">Personalized Feed</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 leading-relaxed">
                Set up your profile to get news tailored to your interests and age group.
              </p>
              <Button size="sm" className="w-full" onClick={() => setOnboarding(true)}>
                Get Started
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
