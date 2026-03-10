"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { Article, Category } from "@/lib/types";
import { getArticlesForCategory } from "@/lib/newsService";
import { scoreArticleForUser } from "@/lib/utils";
import { cacheArticles } from "@/lib/articleCache";
import { ArticleCard } from "./ArticleCard";
import { Button } from "./ui/Button";
import { useAuthUser } from "@/contexts/AuthUserContext";

interface NewsFeedProps {
  category: Category;
  sortBy?: "latest" | "trending" | "personalized";
  layout?: "grid" | "list";
}

export function NewsFeed({ category, sortBy = "latest", layout = "grid" }: NewsFeedProps) {
  const { interests, readHistoryIds } = useAuthUser();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchArticles = useCallback(async (pg: number = 1, append = false) => {
    try {
      if (pg === 1) setLoading(true);
      else setLoadingMore(true);
      setError(null);

      const data = await getArticlesForCategory(category, pg);

      if (data.length === 0) {
        setHasMore(false);
      } else {
        let sorted = [...data];

        if (sortBy === "trending") {
          sorted = sorted.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
        } else if (sortBy === "personalized") {
          const recentHistory = readHistoryIds.slice(0, 20);
          sorted = sorted.sort((a, b) =>
            scoreArticleForUser(
              { category: b.category, tags: b.tags, viewCount: b.viewCount },
              [...interests, ...recentHistory],
              readHistoryIds
            ) -
            scoreArticleForUser(
              { category: a.category, tags: a.tags, viewCount: a.viewCount },
              [...interests, ...recentHistory],
              readHistoryIds
            )
          );
        } else {
          sorted = sorted.sort((a, b) =>
            new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
          );
        }

        cacheArticles(sorted);
        if (append) {
          setArticles(prev => [...prev, ...sorted]);
        } else {
          setArticles(sorted);
        }
      }
    } catch {
      setError("Failed to load articles. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sortBy]);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchArticles(1, false);
  }, [category, sortBy, fetchArticles]);

  const loadMore = async () => {
    const nextPage = page + 1;
    setPage(nextPage);
    await fetchArticles(nextPage, true);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
        <p className="text-sm text-gray-400 dark:text-gray-500">Loading latest news...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-8 h-8 text-red-400 mb-3" />
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{error}</p>
        <Button variant="secondary" size="sm" onClick={() => fetchArticles(1)}>
          <RefreshCw className="w-4 h-4" /> Try Again
        </Button>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-sm text-gray-400 dark:text-gray-500">No articles found.</p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => fetchArticles(1)}>
          <RefreshCw className="w-4 h-4" /> Refresh
        </Button>
      </div>
    );
  }

  return (
    <div>
      {layout === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="default" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="horizontal" />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center mt-8">
          <Button
            variant="secondary"
            onClick={loadMore}
            disabled={loadingMore}
          >
            {loadingMore ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</>
            ) : (
              "Load More"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
