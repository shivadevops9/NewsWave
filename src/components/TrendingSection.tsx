"use client";

import React from "react";
import Link from "next/link";
import { Flame, TrendingUp } from "lucide-react";
import { Article } from "@/lib/types";
import { formatTimeAgo, cn } from "@/lib/utils";
import { cacheArticles } from "@/lib/articleCache";

interface TrendingSectionProps {
  articles: Article[];
  className?: string;
}

export function TrendingSection({ articles, className }: TrendingSectionProps) {
  return (
    <div className={cn("bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden", className)}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
        <Flame className="w-4 h-4 text-red-500" />
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Trending Now</h3>
      </div>
      <div className="divide-y divide-gray-50 dark:divide-gray-800">
        {articles.slice(0, 6).map((article, index) => (
          <Link
            key={article.id}
            href={`/article/${article.id}`}
            onClick={() => cacheArticles([article])}
          >
            <div className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group cursor-pointer">
              <span className="text-2xl font-bold text-gray-100 dark:text-gray-800 group-hover:text-gray-200 dark:group-hover:text-gray-700 transition-colors leading-none mt-0.5 select-none min-w-[1.5rem] text-center">
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-xs text-gray-400 dark:text-gray-500 capitalize">{article.category}</span>
                  {article.trending && <TrendingUp className="w-3 h-3 text-red-500" />}
                </div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 line-clamp-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {article.title}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {article.source.name} · {formatTimeAgo(article.publishedAt)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
