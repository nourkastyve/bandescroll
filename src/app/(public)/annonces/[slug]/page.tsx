import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Calendar, ArrowLeft, Download, FileText } from "lucide-react";
import { getPublishedBySlug } from "@/server/content";
import { formatDate } from "@/lib/utils";
import { publicObjectUrl } from "@/lib/minio";

export const dynamic = "force-dynamic";

export default async function AnnouncementDetailPage({ params }: { params: { slug: string } }) {
  const item = await getPublishedBySlug("ANNOUNCEMENT", params.slug);
  if (!item) notFound();
  const images = item.media.filter((m) => m.kind === "IMAGE" || (m.mimeType || "").startsWith("image/"));
  const docs = item.media.filter((m) => m.kind === "PDF" || m.mimeType === "application/pdf");

  return (
    <div className="container-shell py-10">
      <Link href="/annonces" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] mb-6">
        <ArrowLeft size={16} /> Retour aux annonces
      </Link>
      <article className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {item.category && <span className="stamp stamp-dark">{item.category}</span>}
          <span className="text-sm text-[var(--muted)] inline-flex items-center gap-1.5"><Calendar size={15} />{formatDate(item.publishedAt)}</span>
        </div>
        <h1 className="font-display text-[36px] sm:text-[48px] tracking-[-0.03em] leading-[1.08]">{item.title}</h1>
        {item.summary && <p className="mt-5 text-[18px] text-[var(--muted)] leading-[1.75]">{item.summary}</p>}
        {item.body && <div className="mt-8 text-[17px] leading-8 whitespace-pre-wrap text-[var(--text)]">{item.body}</div>}

        {images.length > 0 && (
          <div className="mt-10 border-t border-[var(--line-light)] pt-6">
            <h2 className="font-display text-[24px] mb-4">Images</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {images.map((m) => (
                <a key={m.id} href={publicObjectUrl(m.objectKey)} target="_blank" rel="noreferrer" className="block relative aspect-[4/3] overflow-hidden rounded-[16px] border border-[var(--line-light)] bg-[#f0f0f3]">
                  <Image src={publicObjectUrl(m.objectKey)} alt={m.originalName} fill className="object-cover" sizes="(max-width:640px) 100vw, 50vw" />
                </a>
              ))}
            </div>
          </div>
        )}

        {docs.length > 0 && (
          <div className="mt-10 border-t border-[var(--line-light)] pt-6">
            <h2 className="font-display text-[24px] mb-4">Documents</h2>
            <div className="grid gap-3">
              {docs.map((m) => (
                <a key={m.id} href={publicObjectUrl(m.objectKey)} target="_blank" rel="noreferrer" className="card p-4 flex items-center justify-between gap-4 hover:bg-[#fafafa]">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-[10px] bg-[#f0f0f3] grid place-items-center shrink-0"><FileText size={18} className="text-[var(--muted)]" /></span>
                    <div className="min-w-0">
                      <p className="font-medium text-[14px] truncate">{m.originalName}</p>
                      <p className="text-[12px] text-[var(--muted)] mt-0.5">PDF · {(m.sizeBytes / 1024).toFixed(0)} Ko</p>
                    </div>
                  </div>
                  <Download size={18} className="text-[var(--muted)] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
