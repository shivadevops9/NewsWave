export interface Article {
  id: string;
  title: string;
  description: string;
  content?: string;
  url: string;
  imageUrl?: string;
  author?: string;
  publishedAt: string;
  category: Category;
  source: NewsSource;
  tags: string[];
  trending?: boolean;
  viewCount?: number;
  ageRating?: AgeRating;
  sentiment?: "positive" | "neutral" | "negative";
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  logoUrl?: string;
  country: string;
  tier: 1 | 2 | 3;
}

export type Category =
  | "top"
  | "technology"
  | "business"
  | "world"
  | "science"
  | "health"
  | "entertainment"
  | "sports"
  | "politics"
  | "environment"
  | "social";

export type AgeRating = "all" | "teen" | "adult";

export interface UserProfile {
  id: string;
  name: string;
  age?: number;
  interests: Category[];
  readHistory: string[];
  savedArticles: string[];
  bookmarks: string[];
  createdAt: string;
}

export interface CategoryMeta {
  id: Category;
  label: string;
  icon: string;
  color: string;
  description: string;
}

export interface FeedFilters {
  category: Category;
  sortBy: "latest" | "trending" | "personalized";
  ageFilter?: AgeRating;
  sourceFilter?: string;
}
