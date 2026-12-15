import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";

export async function POST(req: Request) {
  const { user, error } = await requireUser();
  if (error) return error;
  const body = await req.json().catch(() => null);
  const contentId = String(body?.contentId || "");
  if (!contentId) return NextResponse.json({ error: "Missing contentId" }, { status: 400 });

  const existing = await prisma.favorite.findUnique({
    where: { userId_contentId: { userId: user.id, contentId } },
  });
  if (existing) {
    await prisma.favorite.delete({ where: { userId_contentId: { userId: user.id, contentId } } });
    return NextResponse.json({ ok: true, saved: false });
  }
  await prisma.favorite.create({ data: { userId: user.id, contentId } });
  return NextResponse.json({ ok: true, saved: true });
}
