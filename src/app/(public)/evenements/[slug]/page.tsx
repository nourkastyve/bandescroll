import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, MapPin, Clock, Download, FileText } from "lucide-react";
import { getPublishedBySlug } from "@/server/content";
import { formatDateTime } from "@/lib/utils";
import { publicObjectUrl } from "@/lib/minio";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({ params }: { params: { slug: string } }) {
  const item = await getPublishedBySlug("EVENT", params.slug);
  if (!item) notFound();
  const images = item.media.filter((m) => m.kind === "IMAGE" || (m.mimeType || "").startsWith("image/"));
  const cover = images[0];
  const gallery = images.slice(1);
  const docs = item.media.filter((m) => m.kind === "PDF" || m.mimeType === "application/pdf");

  return (
    <div className="container-shell py-10">
      <Link href="/evenements" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] mb-6">
        <ArrowLeft size={16} /> Retour aux événements
      </Link>

      <article>
        <div className="max-w-4xl mb-6">
          <p className="text-[13px] font-medium text-[var(--muted)] mb-3">{item.category || "Événement"}</p>
          <h1 className="font-display text-[36px] sm:text-[52px] tracking-[-0.03em] leading-[1.06]">{item.title}</h1>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[var(--muted)] border-t border-[var(--line-light)] pt-4">
            {item.startAt && <span className="inline-flex items-center gap-1.5"><Clock size={15} />{formatDateTime(item.startAt)}{item.endAt ? ` — ${formatDateTime(item.endAt)}` : ""}</span>}
            {item.location && <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{item.location}</span>}
            <span>Par {item.author.name}</span>
          </div>
        </div>

        {cover && (
          <a href={publicObjectUrl(cover.objectKey)} target="_blank" rel="noreferrer" className="block relative aspect-[16/10] md:aspect-[16/7] overflow-hidden rounded-[20px] border border-[var(--line-light)] bg-[#f0f0f3] mb-8">
            <Image src={publicObjectUrl(cover.objectKey)} alt={item.title} fill priority className="object-cover" sizes="100vw" />
          </a>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            {item.summary && <p className="text-[19px] leading-[1.75] text-[var(--muted)] border-b border-[var(--line-light)] pb-6 mb-6">{item.summary}</p>}
            {item.body && <div className="text-[17px] leading-8 whitespace-pre-wrap text-[var(--text)]">{item.body}</div>}
          </div>
          <aside className="space-y-6">
            <div className="card p-5">
              <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[var(--muted)] mb-3">En bref</p>
              <dl className="space-y-3 text-[14px]">
                {item.startAt && <div><dt className="text-[var(--muted)]">Date</dt><dd className="font-medium mt-0.5">{formatDateTime(item.startAt)}</dd></div>}
                {item.location && <div><dt className="text-[var(--muted)]">Lieu</dt><dd className="font-medium mt-0.5">{item.location}</dd></div>}
                <div><dt className="text-[var(--muted)]">Organisateur</dt><dd className="font-medium mt-0.5">{item.author.name}</dd></div>
              </dl>
            </div>

            {docs.length > 0 && (
              <div className="card p-5">
                <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[var(--muted)] mb-3">Documents</p>
                <div className="space-y-2">
                  {docs.map((m) => (
                    <a key={m.id} href={publicObjectUrl(m.objectKey)} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 p-3 rounded-[12px] hover:bg-[#f5f5f7] border border-transparent hover:border-[var(--line-light)]">
                      <span className="flex items-center gap-2 min-w-0"><FileText size={15} className="text-[var(--muted)] shrink-0" /><span className="text-[14px] font-medium min-w-0 truncate">{m.originalName}</span></span>
                      <Download size={16} className="text-[var(--muted)] shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {gallery.length > 0 && (
          <div className="mt-10 border-t border-[var(--line-light)] pt-8">
            <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[var(--muted)] mb-4">En images</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {gallery.map((m) => (
                <a key={m.id} href={publicObjectUrl(m.objectKey)} target="_blank" rel="noreferrer" className="block relative aspect-[4/3] overflow-hidden rounded-[16px] border border-[var(--line-light)] bg-[#f0f0f3]">
                  <Image src={publicObjectUrl(m.objectKey)} alt="" fill className="object-cover" sizes="(max-width:768px) 50vw, 33vw" />
                </a>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
