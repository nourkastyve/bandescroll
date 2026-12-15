import { NextResponse } from "next/server";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";
import { processAndStoreFile } from "@/lib/media";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { user, error } = await requireRole(ADMIN_ROLES);
  if (error) return error;

  try {
    const form = await req.formData();
    const file = form.get("file");
    const contentId = (form.get("contentId") as string | null) || null;
    const kindRaw = (form.get("kind") as string | null) || undefined;
    const kind = kindRaw === "LOGO" || kindRaw === "PDF" || kindRaw === "IMAGE" ? kindRaw : undefined;
    const isPrivate = form.get("private") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Fichier manquant / Missing file" }, { status: 400 });
    }

    if (contentId) {
      const content = await prisma.content.findUnique({ where: { id: contentId } });
      if (!content) return NextResponse.json({ error: "Contenu introuvable" }, { status: 404 });
      if (!["SUPER_ADMIN","SCHOOL_ADMIN"].includes(user.role) && content.authorId !== user.id) {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
      }
    }

    const processed = await processAndStoreFile(file, { kind, isPrivate });
    const media = await prisma.media.create({
      data: {
        contentId,
        kind: processed.kind,
        bucket: processed.bucket,
        objectKey: processed.objectKey,
        mimeType: processed.mimeType,
        sizeBytes: processed.sizeBytes,
        width: processed.width,
        height: processed.height,
        checksum: processed.checksum,
        originalName: processed.originalName,
      },
    });

    return NextResponse.json({ ok: true, media });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Upload error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
