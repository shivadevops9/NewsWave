"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, BookmarkCheck, Share2, Flame, Clock, ExternalLink } from "lucide-react";
import { Article } from "@/lib/types";
import { formatTimeAgo, cn } from "@/lib/utils";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { useAuthUser } from "@/contexts/AuthUserContext";
import { cacheArticles } from "@/lib/articleCache";

interface ArticleCardProps {
  article: Article;
  variant?: "default" | "hero" | "compact" | "horizontal";
  className?: string;
  onRead?: (article: Article) => void;
}

export function ArticleCard({ article, variant = "default", className, onRead }: ArticleCardProps) {
  const { bookmarkIds, readHistoryIds, toggleSave, markRead } = useAuthUser();
  const [bookmarked, setBookmarked] = useState(
    bookmarkIds.includes(article.id)
  );
  const [shareTooltip, setShareTooltip] = useState(false);

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave(article).then(result => setBookmarked(result));
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({ title: article.title, url: article.url });
    } else {
      navigator.clipboard.writeText(article.url);
      setShareTooltip(true);
      setTimeout(() => setShareTooltip(false), 2000);
    }
  };

  const internalUrl = `/article/${article.id}`;

  const handleClick = () => {
    cacheArticles([article]);
    markRead(article.id);
    if (onRead) onRead(article);
  };

  const categoryColors: Record<string, string> = {
    technology: "default",
    business: "green",
    world: "default",
    science: "purple",
    health: "red",
    entertainment: "yellow",
    sports: "orange",
    politics: "secondary",
    environment: "green",
    social: "purple",
    top: "red",
  };

  const badgeVariant = (categoryColors[article.category] || "default") as "default" | "secondary" | "red" | "green" | "yellow" | "purple" | "orange" | "trending";

  if (variant === "hero") {
    return (
      <Link href={internalUrl} onClick={handleClick}>
        <div className={cn("group relative rounded-3xl overflow-hidden bg-gray-900 cursor-pointer h-[480px] md:h-[560px]", className)}>
          {article.imageUrl && (
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-80"
              sizes="(max-width: 768px) 100vw, 60vw"
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div className="flex gap-2">
                {article.trending && (
                  <Badge variant="trending" className="flex items-center gap-1">
                    <Flame className="w-3 h-3" /> Trending
                  </Badge>
                )}
                <Badge variant={badgeVariant} className="capitalize">{article.category}</Badge>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleShare}
                  className="relative p-2 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  {shareTooltip && (
                    <span className="absolute -bottom-8 right-0 text-xs bg-black/80 text-white px-2 py-1 rounded whitespace-nowrap">Copied!</span>
                  )}
                </button>
                <button
                  onClick={handleBookmark}
                  className="p-2 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white transition-colors"
                >
                  {bookmarked ? <BookmarkCheck className="w-4 h-4 fill-white" /> : <Bookmark className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <h2 className="text-white text-2xl md:text-3xl font-bold leading-tight mb-3 group-hover:text-blue-200 transition-colors">
                {article.title}
              </h2>
              <p className="text-gray-300 text-sm md:text-base line-clamp-2 mb-4">{article.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-white font-semibold text-sm">{article.source.name}</span>
                  <span className="text-gray-400 text-sm flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTimeAgo(article.publishedAt)}
                  </span>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link href={internalUrl} onClick={handleClick}>
        <div className={cn(
          "group flex gap-3 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors cursor-pointer",
          readHistoryIds.includes(article.id) && "opacity-60",
          className
        )}>
          {article.imageUrl && (
            <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
              <Image src={article.imageUrl} alt={article.title} fill className="object-cover" sizes="64px" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{article.source.name}</p>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {article.title}
            </h4>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{formatTimeAgo(article.publishedAt)}</p>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "horizontal") {
    return (
      <Link href={internalUrl} onClick={handleClick}>
        <div className={cn(
          "group flex gap-4 p-4 rounded-2xl bg-white dark:bg-gray-900 hover:shadow-md dark:hover:shadow-gray-900 border border-gray-100 dark:border-gray-800 transition-all cursor-pointer",
          readHistoryIds.includes(article.id) && "opacity-60",
          className
        )}>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={badgeVariant} className="capitalize text-xs">{article.category}</Badge>
              {article.trending && <Badge variant="trending" className="flex items-center gap-1 text-xs"><Flame className="w-2.5 h-2.5" />Hot</Badge>}
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 leading-snug mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {article.title}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{article.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
                <span className="font-medium text-gray-600 dark:text-gray-400">{article.source.name}</span>
                <span>·</span>
                <span>{formatTimeAgo(article.publishedAt)}</span>
              </div>
              <div className="flex gap-1">
                <button onClick={handleShare} className="relative p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 transition-colors">
                  <Share2 className="w-3.5 h-3.5" />
                  {shareTooltip && <span className="absolute -top-8 right-0 text-xs bg-black/80 text-white px-2 py-1 rounded whitespace-nowrap">Copied!</span>}
                </button>
                <button onClick={handleBookmark} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-blue-600 transition-colors">
                  {bookmarked ? <BookmarkCheck className="w-3.5 h-3.5 text-blue-600 fill-blue-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
          {article.imageUrl && (
            <div className="relative w-24 h-24 md:w-32 md:h-28 rounded-xl overflow-hidden flex-shrink-0">
              <Image src={article.imageUrl} alt={article.title} fill className="object-cover" sizes="128px" />
            </div>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link href={internalUrl} onClick={handleClick}>
      <div className={cn(
        "group rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-lg dark:hover:shadow-gray-900 transition-all duration-300 cursor-pointer flex flex-col",
        readHistoryIds.includes(article.id) && "opacity-60",
        className
      )}>
        {article.imageUrl && (
          <div className="relative aspect-[16/9] overflow-hidden">
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="absolute top-3 left-3 flex gap-1.5">
              {article.trending && (
                <Badge variant="trending" className="flex items-center gap-1 text-xs">
                  <Flame className="w-2.5 h-2.5" /> Hot
                </Badge>
              )}
            </div>
          </div>
        )}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={badgeVariant} className="capitalize text-xs">{article.category}</Badge>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 leading-snug mb-2 line-clamp-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex-1">
            {article.title}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{article.description}</p>
          <div className="flex flex-wrap gap-1 mb-3">
            {article.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                #{tag}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{article.source.name}</span>
              <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatTimeAgo(article.publishedAt)}
              </span>
            </div>
            <div className="flex gap-1">
              <button onClick={handleShare} className="relative p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 transition-colors">
                <Share2 className="w-3.5 h-3.5" />
                {shareTooltip && <span className="absolute -top-8 right-0 text-xs bg-black/80 text-white px-2 py-1 rounded whitespace-nowrap">Copied!</span>}
              </button>
              <button onClick={handleBookmark} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-blue-600 transition-colors">
                {bookmarked ? <BookmarkCheck className="w-3.5 h-3.5 text-blue-600 fill-blue-600" /> : <Bookmark className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
