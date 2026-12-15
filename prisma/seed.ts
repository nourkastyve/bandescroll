import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "crypto";

const prisma = new PrismaClient();

function hashSecret(secret: string): string {
  const salt = randomBytes(16);
  const N = 16384, r = 8, p = 1, keyLen = 64;
  const derived = scryptSync(secret.trim(), salt, keyLen, { N, r, p });
  return `scrypt$${N}$${r}$${p}$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

async function main() {
  const name = process.env.SEED_ADMIN_NAME || "Super Admin";
  const matricule = process.env.SEED_ADMIN_MATRICULE || "admin123";
  const nameNormalized = normalizeName(name);

  const existing = await prisma.user.findFirst({ where: { nameNormalized, role: "SUPER_ADMIN", schoolId: null } });
  if (existing) {
    console.log("Super admin already exists:", existing.name);
    return;
  }

  const admin = await prisma.user.create({
    data: {
      name,
      nameNormalized,
      matriculeHash: hashSecret(matricule),
      role: "SUPER_ADMIN",
    },
  });
  console.log("Super admin created:", admin.name);
}

main().finally(() => prisma.$disconnect());
