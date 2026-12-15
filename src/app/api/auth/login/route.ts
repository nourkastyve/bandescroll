import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators";
import { normalizeName, verifyMatricule, createSessionToken, sessionCookieOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides / Invalid input" }, { status: 400 });
    }
    const { name, matricule } = parsed.data;
    const nameNormalized = normalizeName(name);
    const candidates = await prisma.user.findMany({ where: { nameNormalized, isActive: true } });
    let matched = null as typeof candidates[number] | null;
    for (const user of candidates) {
      if (await verifyMatricule(matricule, user.matriculeHash)) {
        matched = user;
        break;
      }
    }
    if (!matched) {
      return NextResponse.json({ error: "Identifiants incorrects / Invalid credentials" }, { status: 401 });
    }
    const token = createSessionToken(matched);
    const res = NextResponse.json({ ok: true, user: { id: matched.id, name: matched.name, role: matched.role, schoolId: matched.schoolId } });
    const opts = sessionCookieOptions();
    res.cookies.set(opts.name, token, opts);
    return res;
  } catch {
    return NextResponse.json({ error: "Erreur serveur / Server error" }, { status: 500 });
  }
}
