import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { hashSecret, verifySecret } from "./password";
import { prisma } from "./prisma";
import type { Role, User } from "@prisma/client";

const SESSION_COOKIE = "cb_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

type SessionPayload = {
  sub: string;
  role: Role;
  name: string;
  schoolId?: string | null;
  exp: number;
};

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return secret;
}

function sign(data: string): string {
  return createHmac("sha256", getSecret()).update(data).digest("base64url");
}

export function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function hashMatricule(matricule: string): Promise<string> {
  return hashSecret(matricule);
}

export async function verifyMatricule(matricule: string, hash: string): Promise<boolean> {
  return verifySecret(matricule, hash);
}

export function createSessionToken(user: Pick<User, "id" | "role" | "name" | "schoolId">): string {
  const payload: SessionPayload = {
    sub: user.id,
    role: user.role,
    name: user.name,
    schoolId: user.schoolId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { school: { select: { id: true, name: true, code: true } } },
  });
  if (!user || !user.isActive) return null;
  return user;
}

export function sessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function canPublish(role: Role): boolean {
  return ["SUPER_ADMIN", "SCHOOL_ADMIN", "SERVICE", "ASSOCIATION", "COMPANY"].includes(role);
}

export function canManageSchools(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function canManageUsers(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";
}
