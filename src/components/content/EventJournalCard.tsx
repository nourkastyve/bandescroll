import Link from "next/link";
import Image from "next/image";
import { formatDateTime } from "@/lib/utils";
import { publicObjectUrl } from "@/lib/minio";
import { MapPin, CalendarDays } from "lucide-react";
import { FavoriteButton } from "@/components/content/FavoriteButton";

type Props = {
  item: {
    id: string;
    slug: string;
    title: string;
    summary: string | null;
    location: string | null;
    startAt: Date | null;
    category: string | null;
    media: { objectKey: string; kind: string; bucket: string }[];
  };
  featured?: boolean;
  index?: number;
  locale?: "fr" | "en";
  isFavorite?: boolean;
  showFavorite?: boolean;
};

export function EventJournalCard({ item, featured, locale = "fr", isFavorite, showFavorite }: Props) {
  const cover = item.media.find((m) => m.kind === "IMAGE");
  const coverUrl = cover ? publicObjectUrl(cover.objectKey) : null;
  const t = {
    fr: { event: "Événement", see: "Voir l'événement →" },
    en: { event: "Event", see: "View event →" },
  }[locale];

  if (featured) {
    return (
      <article className="card overflow-hidden">
        <div className="grid md:grid-cols-[1.1fr_0.9fr]">
          <div className="relative min-h-[260px] md:min-h-[420px] bg-[#e8e8ed] order-1 md:order-2">
            {coverUrl ? (
              <Image src={coverUrl} alt="" fill priority className="object-cover" sizes="(max-width: 900px) 100vw, 45vw" />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-[var(--muted)]">
                <CalendarDays size={40} strokeWidth={1.2} />
              </div>
            )}
          </div>
          <div className="p-6 md:p-8 order-2 md:order-1 flex flex-col justify-center">
            <div className="flex items-center justify-between gap-3">
              <span className="stamp stamp-green w-fit">{item.category || t.event}</span>
              {showFavorite && <FavoriteButton contentId={item.id} initial={!!isFavorite} locale={locale} />}
            </div>
            <h2 className="font-display text-[30px] sm:text-[40px] leading-[1.1] tracking-[-0.02em] mt-4">
              <Link href={`/evenements/${item.slug}`} className="hover:text-[var(--accent)] transition-colors">{item.title}</Link>
            </h2>
            {item.summary && <p className="mt-4 text-[16px] leading-[1.7] text-[var(--muted)] max-w-xl">{item.summary}</p>}
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[var(--muted)]">
              {item.startAt && <span className="inline-flex items-center gap-2"><CalendarDays size={15} aria-hidden />{formatDateTime(item.startAt)}</span>}
              {item.location && <span className="inline-flex items-center gap-2"><MapPin size={15} aria-hidden />{item.location}</span>}
            </div>
            <Link href={`/evenements/${item.slug}`} className="mt-6 text-[15px] font-medium text-[var(--accent)] hover:underline w-fit">
              {t.see}
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card p-5">
      <div className="grid gap-4 grid-cols-[96px_1fr] sm:grid-cols-[140px_1fr] items-start">
        <div className="aspect-[4/5] bg-[#e8e8ed] overflow-hidden relative rounded-[14px]">
          {coverUrl ? (
            <Image src={coverUrl} alt="" fill className="object-cover" sizes="140px" />
          ) : (
            <div className="w-full h-full grid place-items-center text-[var(--muted)]"><CalendarDays size={24} strokeWidth={1.2} /></div>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <span className="stamp stamp-green">{item.category || t.event}</span>
            {showFavorite && <FavoriteButton contentId={item.id} initial={!!isFavorite} locale={locale} />}
          </div>
          <h3 className="font-display text-[22px] leading-[1.2] tracking-[-0.02em] mt-3">
            <Link href={`/evenements/${item.slug}`} className="hover:text-[var(--accent)] transition-colors">{item.title}</Link>
          </h3>
          {item.summary && <p className="mt-2 text-[15px] leading-[1.6] text-[var(--muted)] line-clamp-2">{item.summary}</p>}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[var(--muted)]">
            {item.startAt && <span>{formatDateTime(item.startAt)}</span>}
            {item.location && <span>{item.location}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
