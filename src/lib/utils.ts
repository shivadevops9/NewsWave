import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format, isToday, isYesterday } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimeAgo(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    if (isToday(date)) {
      return formatDistanceToNow(date, { addSuffix: true });
    } else if (isYesterday(date)) {
      return `Yesterday at ${format(date, "h:mm a")}`;
    }
    return format(date, "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

export function truncate(str: string, length: number): string {
  if (!str) return "";
  if (str.length <= length) return str;
  return str.slice(0, length).trim() + "…";
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function extractTags(title: string, description: string, category: string): string[] {
  const tags: string[] = [category];
  const text = `${title} ${description}`.toLowerCase();

  const tagMap: Record<string, string[]> = {
    "ai": ["artificial intelligence", "machine learning", "chatgpt", "openai", "llm", "deep learning"],
    "apple": ["apple", "iphone", "ipad", "mac", "ios", "macos"],
    "google": ["google", "alphabet", "android", "chrome"],
    "tesla": ["tesla", "elon musk", "electric vehicle", "ev"],
    "crypto": ["bitcoin", "ethereum", "crypto", "blockchain", "nft"],
    "climate": ["climate change", "global warming", "carbon", "emissions"],
    "space": ["nasa", "spacex", "space", "mars", "moon", "satellite"],
    "economy": ["inflation", "recession", "gdp", "federal reserve", "interest rate"],
    "election": ["election", "vote", "ballot", "democrat", "republican"],
    "startup": ["startup", "venture capital", "funding", "ipo"],
    "health": ["covid", "pandemic", "vaccine", "cancer", "fda"],
    "privacy": ["privacy", "data breach", "cybersecurity", "hack"],
  };

  Object.entries(tagMap).forEach(([tag, keywords]) => {
    if (keywords.some(kw => text.includes(kw))) {
      tags.push(tag);
    }
  });

  return [...new Set(tags)].slice(0, 6);
}

export function getAgeRating(category: string, tags: string[]): "all" | "teen" | "adult" {
  const adultCategories = ["politics"];
  const allAgeCategories = ["technology", "science", "health", "sports", "environment", "entertainment"];
  if (adultCategories.includes(category)) return "adult";
  if (allAgeCategories.includes(category)) return "all";
  return "all";
}

export function scoreArticleForUser(
  article: { category: string; tags: string[]; viewCount?: number },
  interests: string[],
  readHistory: string[]
): number {
  let score = 0;
  if (interests.includes(article.category)) score += 10;
  article.tags.forEach(tag => {
    if (interests.includes(tag)) score += 3;
  });
  score += Math.log((article.viewCount || 0) + 1) * 0.5;
  return score;
}
