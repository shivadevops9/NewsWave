"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Clock, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const TRENDING_SEARCHES = [
  "AI breakthrough", "Climate summit", "Stock market", "Space exploration",
  "Tech layoffs", "Health breakthrough", "Election results", "World Cup",
];

interface SearchBarProps {
  autoFocus?: boolean;
  onSearch?: () => void;
  className?: string;
}

export function SearchBar({ autoFocus, onSearch, className }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("newswave_searches");
      if (stored) setRecentSearches(JSON.parse(stored).slice(0, 5));
    } catch {}
  }, []);

  const handleSearch = (q?: string) => {
    const searchQuery = q || query;
    if (!searchQuery.trim()) return;
    try {
      const stored = localStorage.getItem("newswave_searches");
      const prev: string[] = stored ? JSON.parse(stored) : [];
      const updated = [searchQuery, ...prev.filter(s => s !== searchQuery)].slice(0, 10);
      localStorage.setItem("newswave_searches", JSON.stringify(updated));
      setRecentSearches(updated.slice(0, 5));
    } catch {}
    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    setFocused(false);
    setQuery("");
    if (onSearch) onSearch();
  };

  const clearRecent = (e: React.MouseEvent, item: string) => {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== item);
    setRecentSearches(updated);
    try {
      localStorage.setItem("newswave_searches", JSON.stringify(updated));
    } catch {}
  };

  const showDropdown = focused && (recentSearches.length > 0 || query.length === 0);

  return (
    <div className={cn("relative w-full", className)}>
      <div className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all duration-200",
        focused
          ? "border-blue-400 bg-white dark:bg-gray-900 shadow-sm shadow-blue-100 dark:shadow-blue-900/20"
          : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
      )}>
        <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search news, topics, sources..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={e => e.key === "Enter" && handleSearch()}
          className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none"
        />
        {query && (
          <button onClick={() => setQuery("")} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl shadow-black/10 dark:shadow-black/40 overflow-hidden z-50">
          {recentSearches.length > 0 && (
            <div className="p-3">
              <p className="text-xs font-medium text-gray-400 dark:text-gray-500 px-2 mb-2">Recent</p>
              {recentSearches.map(item => (
                <button
                  key={item}
                  onClick={() => handleSearch(item)}
                  className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                >
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span className="flex-1 text-left text-sm text-gray-700 dark:text-gray-300">{item}</span>
                  <button
                    onClick={e => clearRecent(e, item)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 transition-all"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </button>
              ))}
            </div>
          )}
          <div className="p-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs font-medium text-gray-400 dark:text-gray-500 px-2 mb-2">Trending</p>
            <div className="flex flex-wrap gap-2 px-2">
              {TRENDING_SEARCHES.map(item => (
                <button
                  key={item}
                  onClick={() => handleSearch(item)}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                >
                  <TrendingUp className="w-3 h-3" />
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
