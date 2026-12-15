import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { z } from "zod";
import { normalizeName, hashMatricule } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  matricule: z.string().trim().min(4).max(64),
  role: z.enum(["SCHOOL_ADMIN", "SERVICE", "ASSOCIATION", "COMPANY"]),
  schoolId: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  const { user, error } = await requireRole(["SUPER_ADMIN", "SCHOOL_ADMIN"]);
  if (error) return error;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const data = parsed.data;

  let schoolId = data.schoolId || null;
  if (user.role === "SCHOOL_ADMIN") {
    schoolId = user.schoolId;
    if (!["SERVICE", "ASSOCIATION", "COMPANY"].includes(data.role)) {
      return NextResponse.json({ error: "Forbidden role" }, { status: 403 });
    }
  }
  if (user.role === "SUPER_ADMIN" && data.role === "SCHOOL_ADMIN" && !schoolId) {
    return NextResponse.json({ error: "schoolId required for SCHOOL_ADMIN" }, { status: 400 });
  }
  if (data.role !== "SCHOOL_ADMIN" && !schoolId && user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "schoolId required" }, { status: 400 });
  }

  const nameNormalized = normalizeName(data.name);
  const existing = await prisma.user.findFirst({ where: { nameNormalized, role: data.role, schoolId: schoolId ?? null } });
  if (existing) return NextResponse.json({ error: "User already exists" }, { status: 409 });

  const created = await prisma.user.create({
    data: {
      name: data.name.trim(),
      nameNormalized,
      matriculeHash: await hashMatricule(data.matricule),
      role: data.role,
      schoolId: schoolId ?? null,
    },
    select: { id: true, name: true, role: true, schoolId: true, createdAt: true },
  });

  await prisma.auditLog.create({ data: { actorId: user.id, action: "CREATE_USER", entity: "User", entityId: created.id, meta: { role: created.role, schoolId: created.schoolId } } });
  return NextResponse.json({ ok: true, user: created }, { status: 201 });
}

export async function GET() {
  const { user, error } = await requireRole(["SUPER_ADMIN", "SCHOOL_ADMIN"]);
  if (error) return error;
  const where = user.role === "SUPER_ADMIN" ? {} : { schoolId: user.schoolId };
  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, role: true, schoolId: true, isActive: true, createdAt: true, school: { select: { name: true, code: true } } },
    take: 100,
  });
  return NextResponse.json({ items: users });
}
