import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    orderBy: { savedAt: "desc" },
    take: 100,
  });

  return NextResponse.json(bookmarks);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { articleId, title, url, imageUrl, source, category } = await req.json();
  if (!articleId || !title || !url) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const bookmark = await prisma.bookmark.upsert({
    where: { userId_articleId: { userId, articleId } },
    update: { savedAt: new Date() },
    create: { userId, articleId, title, url, imageUrl, source, category },
  });

  return NextResponse.json(bookmark);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { articleId } = await req.json();
  if (!articleId) return NextResponse.json({ error: "Missing articleId" }, { status: 400 });

  await prisma.bookmark.deleteMany({ where: { userId, articleId } });

  return NextResponse.json({ ok: true });
}
