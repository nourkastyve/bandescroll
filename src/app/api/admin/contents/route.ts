import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";
import { contentSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { z } from "zod";

function makeSlug(title: string) {
  return `${slugify(title) || "contenu"}-${Date.now().toString(36)}`;
}

const createSchema = contentSchema.extend({
  visibleSchoolIds: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  const { user, error } = await requireRole(ADMIN_ROLES);
  if (error) return error;
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Données invalides", issues: parsed.error.flatten() }, { status: 400 });
    const d = parsed.data;
    const content = await prisma.content.create({
      data: {
        type: d.type,
        title: d.title,
        slug: makeSlug(d.title),
        summary: d.summary || null,
        body: d.body || null,
        category: d.category || null,
        domain: d.domain || null,
        companyName: d.companyName || null,
        location: d.location || null,
        duration: d.duration || null,
        contact: d.contact || null,
        startAt: d.startAt ? new Date(d.startAt) : null,
        endAt: d.endAt ? new Date(d.endAt) : null,
        deadlineAt: d.deadlineAt ? new Date(d.deadlineAt) : null,
        expiresAt: d.expiresAt ? new Date(d.expiresAt) : null,
        pinned: !!d.pinned,
        authorId: user.id,
        schoolId: user.schoolId || null,
        status: "DRAFT",
        visibleToSchools: d.visibleSchoolIds?.length
          ? { create: d.visibleSchoolIds.map((schoolId) => ({ schoolId })) }
          : undefined,
      },
    });
    await prisma.auditLog.create({ data: { actorId: user.id, action: "CREATE", entity: "Content", entityId: content.id, meta: { type: content.type } } });
    return NextResponse.json({ ok: true, content }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
