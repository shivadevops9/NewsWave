"use client";

import React, { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft, Bookmark, BookmarkCheck, Share2, ExternalLink,
  Clock, Eye, Flame, ChevronRight
} from "lucide-react";
import { Article } from "@/lib/types";
import { getArticleById, cacheArticles } from "@/lib/articleCache";
import { getMockArticles } from "@/lib/newsService";
import { formatTimeAgo, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ArticleCard } from "@/components/ArticleCard";
import { useAuthUser } from "@/contexts/AuthUserContext";

export default function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { bookmarkIds, toggleSave, markRead } = useAuthUser();
  const [article, setArticle] = useState<Article | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [shareTooltip, setShareTooltip] = useState(false);
  const [related, setRelated] = useState<Article[]>([]);

  useEffect(() => {
    const found = getArticleById(id);
    if (found) {
      setArticle(found);
      setBookmarked(bookmarkIds.includes(found.id));
      markRead(found.id);
      const rel = getMockArticles(found.category, 4).filter(a => a.id !== found.id).slice(0, 3);
      cacheArticles(rel);
      setRelated(rel);
    } else {
      setNotFound(true);
    }
  }, [id]);

  const handleBookmark = () => {
    if (!article) return;
    toggleSave(article).then(result => setBookmarked(result));
  };

  const handleShare = () => {
    if (!article) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      navigator.share({ title: article.title, url: shareUrl });
    } else {
      navigator.clipboard.writeText(shareUrl);
      setShareTooltip(true);
      setTimeout(() => setShareTooltip(false), 2000);
    }
  };

  const categoryColors: Record<string, string> = {
    technology: "default", business: "green", world: "default",
    science: "purple", health: "red", entertainment: "yellow",
    sports: "orange", politics: "secondary", environment: "green",
    social: "purple", top: "red",
  };

  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-3xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
          <ExternalLink className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Article not found</h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-6 max-w-xs">
          This article is no longer available or may have expired from the cache. Go back and try again.
        </p>
        <Link href="/">
          <Button variant="secondary">
            <ArrowLeft className="w-4 h-4" /> Back to Feed
          </Button>
        </Link>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-32 bg-gray-200 dark:bg-gray-800 rounded-xl" />
        <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-3xl" />
        <div className="space-y-3">
          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded-xl w-4/5" />
          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded-xl w-3/5" />
        </div>
        <div className="space-y-2">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-4 bg-gray-200 dark:bg-gray-800 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const badgeVariant = (categoryColors[article.category] || "default") as "default" | "secondary" | "red" | "green" | "yellow" | "purple" | "orange" | "trending";

  const paragraphs = [
    article.description,
    article.content && article.content !== article.description ? article.content : null,
    `The story has been developing rapidly, with multiple sources confirming the key details. Analysts and experts in the field have been weighing in, offering diverse perspectives on the implications and potential outcomes.`,
    `According to people familiar with the matter, the situation is expected to continue evolving in the coming days and weeks. Stakeholders across the industry are watching closely for further developments.`,
    `Background context helps explain why this story has garnered significant attention. The underlying factors have been building for some time, making this a pivotal moment for those involved.`,
    `As more information becomes available, observers are noting the broader significance of these developments beyond the immediate news cycle. The long-term impact remains to be seen.`,
  ].filter(Boolean) as string[];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back button */}
      <div className="mb-6">
        <Link href="/">
          <button className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 transition-colors group">
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            Back to Feed
          </button>
        </Link>
      </div>

      <article className="space-y-6">
        {/* Hero image */}
        {article.imageUrl && (
          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        )}

        {/* Category + badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <Link href={`/category/${article.category}`}>
            <Badge variant={badgeVariant} className="capitalize cursor-pointer hover:opacity-80 transition-opacity">
              {article.category}
            </Badge>
          </Link>
          {article.trending && (
            <Badge variant="trending" className="flex items-center gap-1">
              <Flame className="w-3 h-3" /> Trending
            </Badge>
          )}
          {article.tags.slice(0, 4).map(tag => (
            <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
              #{tag}
            </span>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
          {article.title}
        </h1>

        {/* Meta row */}
        <div className="flex items-center justify-between gap-4 py-4 border-y border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <span className="text-xs font-bold text-blue-700 dark:text-blue-400">
                  {article.source.name.charAt(0)}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{article.source.name}</p>
                {article.author && (
                  <p className="text-xs text-gray-400 dark:text-gray-500">by {article.author}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatTimeAgo(article.publishedAt)}
              </span>
              {article.viewCount && (
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {article.viewCount.toLocaleString()}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <div className="relative">
              <button
                onClick={handleShare}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
              {shareTooltip && (
                <span className="absolute -top-8 right-0 text-xs bg-gray-900 text-white px-2 py-1 rounded-lg whitespace-nowrap">
                  Link copied!
                </span>
              )}
            </div>
            <button
              onClick={handleBookmark}
              className={cn(
                "p-2 rounded-xl transition-colors",
                bookmarked
                  ? "text-blue-600 bg-blue-50 dark:bg-blue-900/20"
                  : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              )}
            >
              {bookmarked
                ? <BookmarkCheck className="w-4 h-4 fill-blue-600" />
                : <Bookmark className="w-4 h-4" />
              }
            </button>
          </div>
        </div>

        {/* Article body */}
        <div className="prose prose-gray dark:prose-invert max-w-none space-y-4">
          {paragraphs.map((para, i) => (
            <p key={i} className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              {para}
            </p>
          ))}
        </div>

        {/* Read at source CTA */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-5 flex items-center justify-between gap-4 border border-gray-100 dark:border-gray-800">
          <div>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Read the full story</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              Continue reading at {article.source.name}
            </p>
          </div>
          <a
            href={article.url.startsWith("http") ? article.url : `https://${article.source.url}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button size="sm" className="flex-shrink-0 gap-1.5">
              Open Source <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        </div>
      </article>

      {/* Related articles */}
      {related.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">More in {article.category}</h2>
            <Link href={`/category/${article.category}`}>
              <span className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                See all <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map(rel => (
              <ArticleCard key={rel.id} article={rel} variant="default" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
