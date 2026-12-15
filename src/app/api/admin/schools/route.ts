import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(30),
  city: z.string().trim().max(80).optional().nullable(),
});

export async function POST(req: Request) {
  const { user, error } = await requireRole(["SUPER_ADMIN"]);
  if (error) return error;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const data = parsed.data;
  const school = await prisma.school.create({
    data: { name: data.name, code: data.code.toUpperCase(), city: data.city || null },
  });
  await prisma.auditLog.create({ data: { actorId: user.id, action: "CREATE_SCHOOL", entity: "School", entityId: school.id } });
  return NextResponse.json({ ok: true, school }, { status: 201 });
}

export async function GET() {
  const { error } = await requireRole(["SUPER_ADMIN"]);
  if (error) return error;
  const schools = await prisma.school.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { users: true } } } });
  return NextResponse.json({ items: schools });
}
