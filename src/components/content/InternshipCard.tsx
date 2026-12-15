import Link from "next/link";
import Image from "next/image";
import { formatDate, isExpiringSoon } from "@/lib/utils";
import { publicObjectUrl } from "@/lib/minio";
import { MapPin, Clock, CalendarDays, Building2 } from "lucide-react";
import { FavoriteButton } from "@/components/content/FavoriteButton";

type Props = {
  item: {
    id: string;
    slug: string;
    title: string;
    companyName: string | null;
    domain: string | null;
    location: string | null;
    duration: string | null;
    deadlineAt: Date | null;
    summary: string | null;
    media: { objectKey: string; kind: string; bucket: string }[];
  };
  index?: number;
  locale?: "fr" | "en";
  isFavorite?: boolean;
  showFavorite?: boolean;
};

export function InternshipCard({ item, locale = "fr", isFavorite, showFavorite }: Props) {
  const logo = item.media.find((m) => m.kind === "LOGO" || m.kind === "IMAGE");
  const logoUrl = logo ? publicObjectUrl(logo.objectKey) : null;
  const soon = isExpiringSoon(item.deadlineAt);
  const t = {
    fr: { company: "Entreprise", offer: "Offre de stage", soon: "Bientôt", location: "Lieu non précisé", duration: "Durée non précisée", deadline: "Date limite non précisée", before: "Avant le", view: "Voir l'offre →" },
    en: { company: "Company", offer: "Internship offer", soon: "Soon", location: "Location not specified", duration: "Duration not specified", deadline: "Deadline not specified", before: "Before", view: "View offer →" },
  }[locale];

  return (
    <article className="card p-6 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-[12px] bg-[#f0f0f3] border border-[var(--line-light)] grid place-items-center overflow-hidden shrink-0">
            {logoUrl ? (
              <Image src={logoUrl} alt={item.companyName || "Logo"} width={48} height={48} className="object-cover w-full h-full" />
            ) : (
              <Building2 size={20} className="text-[var(--muted)]" aria-hidden />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[var(--muted)] truncate">{item.companyName || t.company}</p>
            <p className="text-[12px] text-[var(--muted)] mt-0.5">{t.offer}</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap justify-end items-start">
          {item.domain && <span className="stamp stamp-ochre">{item.domain}</span>}
          {soon && <span className="stamp stamp-red">{t.soon}</span>}
          {showFavorite && <FavoriteButton contentId={item.id} initial={!!isFavorite} locale={locale} />}
        </div>
      </div>

      <h3 className="font-display text-[22px] leading-[1.2] mt-4 tracking-[-0.02em]">
        <Link href={`/stages/${item.slug}`} className="hover:text-[var(--accent)] transition-colors">{item.title}</Link>
      </h3>
      {item.summary && <p className="mt-2 text-[15px] leading-[1.6] text-[var(--muted)] line-clamp-2">{item.summary}</p>}

      <div className="mt-5 space-y-2.5 text-[14px] text-[var(--muted)]">
        <p className="flex items-center gap-2"><MapPin size={15} aria-hidden /> {item.location || t.location}</p>
        <p className="flex items-center gap-2"><Clock size={15} aria-hidden /> {item.duration || t.duration}</p>
        <p className="flex items-center gap-2"><CalendarDays size={15} aria-hidden /> {item.deadlineAt ? `${t.before} ${formatDate(item.deadlineAt)}` : t.deadline}</p>
      </div>

      <div className="mt-5 pt-4 border-t border-[var(--line-light)] flex items-center justify-end">
        <Link href={`/stages/${item.slug}`} className="text-[14px] font-medium text-[var(--accent)] hover:underline">
          {t.view}
        </Link>
      </div>
    </article>
  );
}
