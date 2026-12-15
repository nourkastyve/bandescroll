import { prisma } from "@/lib/prisma";
import { Prisma, type ContentType, type ContentStatus } from "@prisma/client";

const PAGE_SIZE_DEFAULT = 12;
const PAGE_SIZE_MAX = 30;

export type PageParams = { cursor?: string | null; limit?: number; q?: string | null };

function take(limit?: number) {
  const n = Number(limit || PAGE_SIZE_DEFAULT);
  return Math.min(Math.max(n, 1), PAGE_SIZE_MAX);
}

export async function listPublished(
  type: ContentType,
  params: PageParams & { category?: string | null; domain?: string | null; schoolId?: string | null }
) {
  const limit = take(params.limit);
  const visibilityFilter: Prisma.ContentWhereInput = {
    OR: [
      { visibleToSchools: { none: {} } },
      ...(params.schoolId ? [{ visibleToSchools: { some: { schoolId: params.schoolId } } }] : []),
    ],
  };

  const where: Prisma.ContentWhereInput = {
    type,
    status: "PUBLISHED",
    ...visibilityFilter,
    OR: params.q
      ? [
          { title: { contains: params.q, mode: "insensitive" } },
          { summary: { contains: params.q, mode: "insensitive" } },
          { companyName: { contains: params.q, mode: "insensitive" } },
          { category: { contains: params.q, mode: "insensitive" } },
          { domain: { contains: params.q, mode: "insensitive" } },
        ]
      : undefined,
    category: params.category || undefined,
    domain: params.domain || undefined,
  };

  const items = await prisma.content.findMany({
    where,
    orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(params.cursor ? { cursor: { id: params.cursor }, skip: 1 } : {}),
    select: {
      id: true, type: true, title: true, slug: true, summary: true, category: true, domain: true,
      companyName: true, location: true, duration: true, startAt: true, endAt: true, deadlineAt: true,
      publishedAt: true, pinned: true, status: true,
      media: { take: 1, where: { kind: { in: ["IMAGE", "LOGO"] } }, select: { objectKey: true, kind: true, bucket: true } },
    },
  });

  const hasMore = items.length > limit;
  const page = hasMore ? items.slice(0, limit) : items;
  return { items: page, nextCursor: hasMore ? page[page.length - 1].id : null, hasMore };
}

export async function getPublishedBySlug(type: ContentType, slug: string) {
  return prisma.content.findFirst({
    where: { type, slug, status: "PUBLISHED" },
    include: {
      media: { orderBy: { createdAt: "asc" } },
      author: { select: { name: true, role: true } },
      visibleToSchools: { select: { schoolId: true } },
    },
  });
}

export async function listForAdmin(params: PageParams & { type?: ContentType; status?: ContentStatus; authorId?: string; schoolId?: string | null }) {
  const limit = take(params.limit);
  const where: Prisma.ContentWhereInput = {
    type: params.type,
    status: params.status,
    authorId: params.authorId,
    ...(params.schoolId ? { schoolId: params.schoolId } : {}),
    OR: params.q ? [{ title: { contains: params.q, mode: "insensitive" } }] : undefined,
  };
  const items = await prisma.content.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }],
    take: limit + 1,
    ...(params.cursor ? { cursor: { id: params.cursor }, skip: 1 } : {}),
    include: { author: { select: { name: true } }, _count: { select: { media: true } } },
  });
  const hasMore = items.length > limit;
  const page = hasMore ? items.slice(0, limit) : items;
  return { items: page, nextCursor: hasMore ? page[page.length - 1].id : null, hasMore };
}

export async function expireDueContent() {
  const now = new Date();
  const r = await prisma.content.updateMany({
    where: {
      status: "PUBLISHED",
      OR: [{ expiresAt: { lt: now } }, { endAt: { lt: now }, type: "EVENT" }, { deadlineAt: { lt: now }, type: "INTERNSHIP" }],
    },
    data: { status: "EXPIRED" },
  });
  return r.count;
}
