import { CategoryMeta, NewsSource } from "./types";

export const CATEGORIES: CategoryMeta[] = [
  { id: "top", label: "Top Stories", icon: "Flame", color: "text-red-500", description: "The biggest stories right now" },
  { id: "world", label: "World", icon: "Globe", color: "text-blue-500", description: "Global news and international affairs" },
  { id: "technology", label: "Technology", icon: "Cpu", color: "text-purple-500", description: "Tech, AI, and innovation" },
  { id: "business", label: "Business", icon: "TrendingUp", color: "text-green-500", description: "Markets, finance, and economy" },
  { id: "science", label: "Science", icon: "FlaskConical", color: "text-cyan-500", description: "Discoveries and research" },
  { id: "health", label: "Health", icon: "Heart", color: "text-pink-500", description: "Medicine, wellness, and healthcare" },
  { id: "entertainment", label: "Entertainment", icon: "Clapperboard", color: "text-yellow-500", description: "Movies, music, and culture" },
  { id: "sports", label: "Sports", icon: "Trophy", color: "text-orange-500", description: "Sports news and results" },
  { id: "politics", label: "Politics", icon: "Landmark", color: "text-slate-500", description: "Political news and policy" },
  { id: "environment", label: "Environment", icon: "Leaf", color: "text-emerald-500", description: "Climate and environment" },
  { id: "social", label: "Social", icon: "Users", color: "text-indigo-500", description: "Social trends and culture" },
];

export const TOP_SOURCES: NewsSource[] = [
  { id: "reuters", name: "Reuters", url: "https://reuters.com", country: "global", tier: 1 },
  { id: "bloomberg", name: "Bloomberg", url: "https://bloomberg.com", country: "us", tier: 1 },
  { id: "bbc", name: "BBC News", url: "https://bbc.com/news", country: "uk", tier: 1 },
  { id: "nyt", name: "New York Times", url: "https://nytimes.com", country: "us", tier: 1 },
  { id: "guardian", name: "The Guardian", url: "https://theguardian.com", country: "uk", tier: 1 },
  { id: "wsj", name: "Wall Street Journal", url: "https://wsj.com", country: "us", tier: 1 },
  { id: "ft", name: "Financial Times", url: "https://ft.com", country: "uk", tier: 1 },
  { id: "ap", name: "Associated Press", url: "https://apnews.com", country: "us", tier: 1 },
  { id: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com", country: "us", tier: 2 },
  { id: "wired", name: "Wired", url: "https://wired.com", country: "us", tier: 2 },
  { id: "verge", name: "The Verge", url: "https://theverge.com", country: "us", tier: 2 },
  { id: "ars", name: "Ars Technica", url: "https://arstechnica.com", country: "us", tier: 2 },
  { id: "nature", name: "Nature", url: "https://nature.com", country: "global", tier: 1 },
  { id: "economist", name: "The Economist", url: "https://economist.com", country: "uk", tier: 1 },
  { id: "aljazeera", name: "Al Jazeera", url: "https://aljazeera.com", country: "global", tier: 1 },
  { id: "dw", name: "Deutsche Welle", url: "https://dw.com", country: "de", tier: 1 },
  { id: "france24", name: "France 24", url: "https://france24.com", country: "fr", tier: 1 },
  { id: "hindu", name: "The Hindu", url: "https://thehindu.com", country: "in", tier: 2 },
  { id: "scmp", name: "South China Morning Post", url: "https://scmp.com", country: "hk", tier: 2 },
  { id: "timesofindia", name: "Times of India", url: "https://timesofindia.com", country: "in", tier: 2 },
];

export const RSS_FEEDS: Record<string, { url: string; category: string; source: string }[]> = {
  technology: [
    { url: "https://feeds.feedburner.com/TechCrunch", category: "technology", source: "techcrunch" },
    { url: "https://www.wired.com/feed/rss", category: "technology", source: "wired" },
    { url: "https://www.theverge.com/rss/index.xml", category: "technology", source: "verge" },
    { url: "https://feeds.arstechnica.com/arstechnica/technology-lab", category: "technology", source: "ars" },
  ],
  world: [
    { url: "https://feeds.bbci.co.uk/news/world/rss.xml", category: "world", source: "bbc" },
    { url: "https://www.aljazeera.com/xml/rss/all.xml", category: "world", source: "aljazeera" },
    { url: "https://rss.dw.com/rdf/rss-en-all", category: "world", source: "dw" },
  ],
  business: [
    { url: "https://feeds.bbci.co.uk/news/business/rss.xml", category: "business", source: "bbc" },
  ],
  science: [
    { url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml", category: "science", source: "bbc" },
  ],
  health: [
    { url: "https://feeds.bbci.co.uk/news/health/rss.xml", category: "health", source: "bbc" },
  ],
  entertainment: [
    { url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml", category: "entertainment", source: "bbc" },
  ],
  sports: [
    { url: "https://feeds.bbci.co.uk/sport/rss.xml", category: "sports", source: "bbc" },
  ],
};

export const AGE_CONTENT_MAP = {
  all: ["top", "technology", "business", "world", "science", "health", "entertainment", "sports", "environment", "social"],
  teen: ["top", "technology", "science", "health", "entertainment", "sports", "environment", "social"],
  adult: ["top", "technology", "business", "world", "science", "health", "entertainment", "sports", "politics", "environment", "social"],
};

export const NEWSAPI_BASE = "https://newsapi.org/v2";
