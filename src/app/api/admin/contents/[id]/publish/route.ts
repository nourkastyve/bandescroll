import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { user, error } = await requireRole(ADMIN_ROLES);
  if (error) return error;
  const content = await prisma.content.findUnique({ where: { id: params.id } });
  if (!content) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  if (!["SUPER_ADMIN","SCHOOL_ADMIN"].includes(user.role) && content.authorId !== user.id) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const updated = await prisma.content.update({
    where: { id: content.id },
    data: { status: "PUBLISHED", publishedAt: content.publishedAt ?? new Date() },
  });
  await prisma.auditLog.create({ data: { actorId: user.id, action: "PUBLISH", entity: "Content", entityId: content.id } });

  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/admin/contenus", req.url));
  }
  return NextResponse.json({ ok: true, content: updated });
}
