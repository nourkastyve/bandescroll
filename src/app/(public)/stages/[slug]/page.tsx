import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, MapPin, Clock, CalendarClock, Building2, Download, Mail, Globe, FileText } from "lucide-react";
import { getPublishedBySlug } from "@/server/content";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { publicObjectUrl } from "@/lib/minio";

export const dynamic = "force-dynamic";

export default async function InternshipDetailPage({ params }: { params: { slug: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect(`/connexion?next=/stages/${params.slug}`);

  const item = await getPublishedBySlug("INTERNSHIP", params.slug);
  if (!item) notFound();
  const logo = item.media.find((m) => m.kind === "LOGO" || m.kind === "IMAGE");
  const docs = item.media.filter((m) => m.kind === "PDF" || m.mimeType === "application/pdf");
  const images = item.media.filter((m) => (m.kind === "IMAGE" || (m.mimeType || "").startsWith("image/")) && m.id !== logo?.id);

  return (
    <div className="container-shell py-10">
      <Link href="/stages" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] mb-6">
        <ArrowLeft size={16} /> Retour aux offres
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] items-start">
        <article className="card p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-[14px] bg-[#f0f0f3] border border-[var(--line-light)] grid place-items-center overflow-hidden shrink-0">
              {logo ? <Image src={publicObjectUrl(logo.objectKey)} alt="" width={56} height={56} className="object-cover w-full h-full" /> : <Building2 size={26} className="text-[var(--muted)]" />}
            </div>
            <div>
              <p className="text-[13px] font-medium text-[var(--muted)]">{item.companyName || "Entreprise"}</p>
              <h1 className="font-display text-[32px] sm:text-[40px] tracking-[-0.03em] mt-1 leading-[1.1]">{item.title}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                {item.domain && <span className="stamp stamp-dark">{item.domain}</span>}
                {item.duration && <span className="stamp stamp-ochre">{item.duration}</span>}
              </div>
            </div>
          </div>

          {item.summary && <p className="mt-6 text-[17px] text-[var(--muted)] leading-[1.75]">{item.summary}</p>}
          {item.body && <div className="mt-6 text-[16px] leading-8 whitespace-pre-wrap text-[var(--text)] border-t border-[var(--line-light)] pt-6">{item.body}</div>}

          {images.length > 0 && (
            <div className="mt-8 border-t border-[var(--line-light)] pt-6">
              <h2 className="font-display text-[24px] mb-4">Visuel</h2>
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
            <div className="mt-8 border-t border-[var(--line-light)] pt-6">
              <h2 className="font-display text-[24px] mb-4">Documents</h2>
              <div className="space-y-2">
                {docs.map((m) => (
                  <a key={m.id} href={publicObjectUrl(m.objectKey)} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 p-4 rounded-[14px] border border-[var(--line-light)] hover:bg-[#fafafa]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-[10px] bg-[#f0f0f3] grid place-items-center shrink-0"><FileText size={18} className="text-[var(--muted)]" /></span>
                      <div className="min-w-0">
                        <p className="font-medium text-[14px] truncate">{m.originalName}</p>
                        <p className="text-[12px] text-[var(--muted)] mt-1">PDF · {(m.sizeBytes / 1024).toFixed(0)} Ko</p>
                      </div>
                    </div>
                    <Download size={18} className="text-[var(--muted)] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </article>

        <aside className="space-y-4">
          <div className="card p-5">
            <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[var(--muted)] mb-4">Informations</p>
            <div className="space-y-4 text-[14px]">
              <div className="flex gap-3"><span className="w-9 h-9 rounded-[10px] bg-[#f5f5f7] grid place-items-center text-[var(--muted)] shrink-0"><MapPin size={16} /></span><div><p className="text-[var(--muted)]">Lieu</p><p className="font-medium">{item.location || "Non précisé"}</p></div></div>
              <div className="flex gap-3"><span className="w-9 h-9 rounded-[10px] bg-[#f5f5f7] grid place-items-center text-[var(--muted)] shrink-0"><Clock size={16} /></span><div><p className="text-[var(--muted)]">Durée</p><p className="font-medium">{item.duration || "Non précisée"}</p></div></div>
              <div className="flex gap-3"><span className="w-9 h-9 rounded-[10px] bg-[#f5f5f7] grid place-items-center text-[var(--muted)] shrink-0"><CalendarClock size={16} /></span><div><p className="text-[var(--muted)]">Date limite</p><p className="font-medium">{item.deadlineAt ? formatDate(item.deadlineAt) : "Non précisée"}</p></div></div>
            </div>
          </div>
          <div className="card p-5">
            <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[var(--muted)] mb-4">Contact / Postuler</p>
            {item.contact ? (
              <div className="text-[14px] space-y-2">
                {item.contact.includes("@") ? (
                  <a href={`mailto:${item.contact}`} className="inline-flex items-center gap-2 font-medium text-[var(--accent)] break-all"><Mail size={16} />{item.contact}</a>
                ) : item.contact.startsWith("http") ? (
                  <a href={item.contact} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-medium text-[var(--accent)] break-all"><Globe size={16} />{item.contact}</a>
                ) : (
                  <p className="font-medium text-[var(--text)]">{item.contact}</p>
                )}
              </div>
            ) : (
              <p className="text-[14px] text-[var(--muted)]">Voir le document de l&apos;offre pour les modalités.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
