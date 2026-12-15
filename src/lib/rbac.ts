import type { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Authentification requise / Authentication required" }, { status: 401 }) as NextResponse };
  }
  return { user };
}

export async function requireRole(roles: Role[]) {
  const { user, error } = await requireUser();
  if (error) return { error };
  if (!roles.includes(user.role)) {
    return { error: NextResponse.json({ error: "Accès refusé / Forbidden" }, { status: 403 }) as NextResponse };
  }
  return { user };
}

export const ADMIN_ROLES: Role[] = ["SUPER_ADMIN", "SCHOOL_ADMIN", "SERVICE", "ASSOCIATION", "COMPANY"];
export const SCHOOL_MANAGER_ROLES: Role[] = ["SUPER_ADMIN", "SCHOOL_ADMIN"];

export function canPublish(role: Role): boolean {
  return ADMIN_ROLES.includes(role);
}
export function canManageSchools(role: Role): boolean {
  return role === "SUPER_ADMIN";
}
export function canManageUsers(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN";
}
