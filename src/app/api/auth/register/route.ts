import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import { normalizeName, hashMatricule, createSessionToken, sessionCookieOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides / Invalid input" }, { status: 400 });
    }
    const { name, matricule } = parsed.data;
    const nameNormalized = normalizeName(name);

    const existing = await prisma.user.findFirst({ where: { nameNormalized, role: "STUDENT", schoolId: null } });
    if (existing) {
      return NextResponse.json({ error: "Compte existant. Connectez-vous. / Account exists, please sign in." }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        nameNormalized,
        matriculeHash: await hashMatricule(matricule),
        role: "STUDENT",
      },
    });

    const token = createSessionToken(user);
    const res = NextResponse.json({ ok: true, user: { id: user.id, name: user.name, role: user.role } }, { status: 201 });
    const opts = sessionCookieOptions();
    res.cookies.set(opts.name, token, opts);
    return res;
  } catch {
    return NextResponse.json({ error: "Erreur serveur / Server error" }, { status: 500 });
  }
}
