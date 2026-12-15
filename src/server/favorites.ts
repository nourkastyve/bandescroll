import { prisma } from "@/lib/prisma";

export async function getFavoriteIds(userId: string | null | undefined) {
  if (!userId) return new Set<string>();
  const rows = await prisma.favorite.findMany({ where: { userId }, select: { contentId: true } });
  return new Set(rows.map((r) => r.contentId));
}
