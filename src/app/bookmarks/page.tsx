"use client";

import React, { useState, useEffect } from "react";
import { Bookmark, BookmarkX, Sparkles } from "lucide-react";
import { Article } from "@/lib/types";
import { getMockArticles } from "@/lib/newsService";
import { ArticleCard } from "@/components/ArticleCard";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/contexts/AuthUserContext";
import Link from "next/link";

export default function BookmarksPage() {
  const { guestProfile: profile, isLoggedIn, bookmarkIds, setOnboarding } = useAuthUser();
  const [bookmarkedArticles, setBookmarkedArticles] = useState<Article[]>([]);

  useEffect(() => {
    if (bookmarkIds.length === 0) {
      setBookmarkedArticles([]);
      return;
    }
    const allArticles = [
      ...getMockArticles("top", 12),
      ...getMockArticles("technology", 12),
      ...getMockArticles("business", 12),
      ...getMockArticles("world", 12),
    ];
    const saved = allArticles.filter(a => bookmarkIds.includes(a.id));
    setBookmarkedArticles(saved);
  }, [bookmarkIds]);

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Bookmark className="w-14 h-14 text-gray-200 dark:text-gray-700 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Your bookmarks</h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-6 max-w-xs">
          Create a profile to save articles and access them anytime, from any device.
        </p>
        <Button onClick={() => setOnboarding(true)}>
          <Sparkles className="w-4 h-4" /> Get Started
        </Button>
      </div>
    );
  }

  if (bookmarkedArticles.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bookmarks</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Articles you've saved for later</p>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BookmarkX className="w-14 h-14 text-gray-200 dark:text-gray-700 mb-4" />
          <h2 className="text-lg font-semibold text-gray-500 dark:text-gray-400 mb-2">No bookmarks yet</h2>
          <p className="text-sm text-gray-400 dark:text-gray-500 mb-6 max-w-xs">
            Tap the bookmark icon on any article to save it here for later reading.
          </p>
          <Link href="/">
            <Button variant="secondary">Browse News</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bookmarks</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {bookmarkedArticles.length} saved article{bookmarkedArticles.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bookmarkedArticles.map(article => (
          <ArticleCard key={article.id} article={article} variant="default" />
        ))}
      </div>
    </div>
  );
}
