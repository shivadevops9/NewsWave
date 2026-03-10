import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const interests = await prisma.userInterest.findMany({
    where: { userId: session.user.id },
  });

  return NextResponse.json(interests.map((i: { category: string }) => i.category));
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { categories }: { categories: string[] } = await req.json();

  await prisma.userInterest.deleteMany({ where: { userId } });

  if (categories.length > 0) {
    await prisma.userInterest.createMany({
      data: categories.map((category) => ({ userId, category })),
      skipDuplicates: true,
    });
  }

  return NextResponse.json({ ok: true, count: categories.length });
}
