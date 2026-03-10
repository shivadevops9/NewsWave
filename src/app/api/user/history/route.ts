import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const history = await prisma.readHistory.findMany({
    where: { userId },
    orderBy: { readAt: "desc" },
    take: 200,
  });

  return NextResponse.json(history.map((h: { articleId: string }) => h.articleId));
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { articleId } = await req.json();
  if (!articleId) return NextResponse.json({ error: "Missing articleId" }, { status: 400 });

  await prisma.readHistory.upsert({
    where: { userId_articleId: { userId, articleId } },
    update: { readAt: new Date() },
    create: { userId, articleId },
  });

  return NextResponse.json({ ok: true });
}
