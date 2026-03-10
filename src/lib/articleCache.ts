"use client";

import { Article } from "./types";

const CACHE_KEY = "newswave_article_cache";
const MAX_CACHED = 200;

let memoryCache: Record<string, Article> = {};

function loadFromSession(): Record<string, Article> {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveToSession(cache: Record<string, Article>) {
  if (typeof window === "undefined") return;
  try {
    const entries = Object.entries(cache).slice(-MAX_CACHED);
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {}
}

export function cacheArticles(articles: Article[]) {
  if (typeof window !== "undefined" && Object.keys(memoryCache).length === 0) {
    memoryCache = loadFromSession();
  }
  articles.forEach(a => {
    memoryCache[a.id] = a;
  });
  saveToSession(memoryCache);
}

export function getArticleById(id: string): Article | null {
  if (typeof window !== "undefined" && Object.keys(memoryCache).length === 0) {
    memoryCache = loadFromSession();
  }
  return memoryCache[id] || null;
}
