import { NextRequest, NextResponse } from "next/server";
import { getArticlesForCategory } from "@/lib/newsService";
import { Category } from "@/lib/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = (searchParams.get("category") || "top") as Category;
  const page = parseInt(searchParams.get("page") || "1", 10);

  try {
    const articles = await getArticlesForCategory(category, page);
    return NextResponse.json({ articles, category, page });
  } catch {
    return NextResponse.json({ error: "Failed to fetch articles" }, { status: 500 });
  }
}
