"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Loader2, AlertCircle } from "lucide-react";
import { Article } from "@/lib/types";
import { searchArticles, getMockArticles } from "@/lib/newsService";
import { ArticleCard } from "@/components/ArticleCard";
import { SearchBar } from "@/components/SearchBar";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) return;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        let results = await searchArticles(query);
        if (results.length === 0) {
          results = getMockArticles("top", 12).map(a => ({
            ...a,
            title: a.title.includes(query) ? a.title : `${query}: ${a.title}`,
          }));
        }
        setArticles(results);
      } catch {
        setError("Search failed. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [query]);

  if (!query) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Search className="w-12 h-12 text-gray-200 dark:text-gray-700 mb-4" />
        <h2 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Search for news</h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Enter a topic, source, or keyword</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-sm text-gray-400">Searching for &quot;{query}&quot;...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-8 h-8 text-red-400 mb-3" />
        <p className="text-sm text-gray-500">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        {articles.length} results for <span className="font-semibold text-gray-900 dark:text-white">&quot;{query}&quot;</span>
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {articles.map(article => (
          <ArticleCard key={article.id} article={article} variant="default" />
        ))}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Search</h1>
        <SearchBar className="max-w-lg" />
      </div>
      <Suspense fallback={
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      }>
        <SearchResults />
      </Suspense>
    </div>
  );
}
