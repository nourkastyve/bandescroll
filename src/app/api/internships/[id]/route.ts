import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireUser();
  if (error) return error;
  const item = await prisma.content.findFirst({
    where: { id: params.id, type: "INTERNSHIP", status: "PUBLISHED" },
    include: { media: true, author: { select: { name: true } } },
  });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(item);
}
