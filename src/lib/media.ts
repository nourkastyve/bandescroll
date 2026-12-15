import sharp from "sharp";
import { randomUUID } from "crypto";
import { getMinio, BUCKET_PUBLIC, BUCKET_PRIVATE, ensureBuckets } from "./minio";

export type ProcessedMedia = {
  bucket: string;
  objectKey: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  kind: "IMAGE" | "PDF" | "LOGO";
  originalName: string;
  checksum: string;
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_PDF_BYTES = 15 * 1024 * 1024;

async function compressPdf(buffer: Buffer): Promise<Buffer> {
  // Best-effort compression: use ghostscript if available, otherwise keep original.
  // This keeps the app portable; production image should include ghostscript.
  const { spawnSync } = await import("child_process");
  const { writeFileSync, readFileSync, unlinkSync, mkdtempSync } = await import("fs");
  const { tmpdir } = await import("os");
  const { join } = await import("path");
  try {
    const dir = mkdtempSync(join(tmpdir(), "pdf-"));
    const input = join(dir, "in.pdf");
    const output = join(dir, "out.pdf");
    writeFileSync(input, buffer);
    const gs = spawnSync("gs", [
      "-sDEVICE=pdfwrite",
      "-dCompatibilityLevel=1.4",
      "-dPDFSETTINGS=/ebook",
      "-dNOPAUSE",
      "-dQUIET",
      "-dBATCH",
      "-dDetectDuplicateImages=true",
      "-dCompressFonts=true",
      `-sOutputFile=${output}`,
      input,
    ], { timeout: 30000 });
    if (gs.status === 0) {
      const out = readFileSync(output);
      try { unlinkSync(input); unlinkSync(output); } catch {}
      // Only use compressed if it's actually smaller.
      return out.length > 0 && out.length < buffer.length ? out : buffer;
    }
    return buffer;
  } catch {
    return buffer;
  }
}

export async function processAndStoreFile(
  file: File,
  opts: { kind?: "IMAGE" | "PDF" | "LOGO"; isPrivate?: boolean } = {}
): Promise<ProcessedMedia> {
  await ensureBuckets();
  const mime = file.type;
  const originalName = file.name || "file";
  const bytes = Buffer.from(await file.arrayBuffer());
  const isImage = ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(mime);
  const isPdf = mime === "application/pdf";

  if (!isImage && !isPdf) throw new Error("Type de fichier non autorisé / Unsupported file type");
  if (isImage && bytes.length > MAX_IMAGE_BYTES) throw new Error("Image trop volumineuse (max 10 Mo)");
  if (isPdf && bytes.length > MAX_PDF_BYTES) throw new Error("PDF trop volumineux (max 15 Mo)");

  let out: Buffer;
  let outMime = mime;
  let width: number | undefined;
  let height: number | undefined;
  const kind: "IMAGE" | "PDF" | "LOGO" = opts.kind || (isPdf ? "PDF" : "IMAGE");
  let ext = "bin";

  if (isImage) {
    const image = sharp(bytes, { failOn: "none" }).rotate();
    const meta = await image.metadata();
    const maxDim = kind === "LOGO" ? 512 : 1600;
    const pipeline = image
      .resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78, effort: 4 });
    out = await pipeline.toBuffer();
    const outMeta = await sharp(out).metadata();
    width = outMeta.width ?? meta.width;
    height = outMeta.height ?? meta.height;
    outMime = "image/webp";
    ext = "webp";
  } else {
    out = await compressPdf(bytes);
    outMime = "application/pdf";
    ext = "pdf";
  }

  const bucket = opts.isPrivate ? BUCKET_PRIVATE : BUCKET_PUBLIC;
  const objectKey = `${kind.toLowerCase()}/${new Date().getFullYear()}/${randomUUID()}.${ext}`;
  const { createHash } = await import("crypto");
  const checksum = createHash("sha256").update(out).digest("hex");

  await getMinio().putObject(bucket, objectKey, out, out.length, {
    "Content-Type": outMime,
    "Cache-Control": opts.isPrivate ? "private, max-age=0, no-store" : "public, max-age=31536000, immutable",
  });

  return { bucket, objectKey, mimeType: outMime, sizeBytes: out.length, width, height, kind, originalName, checksum };
}
