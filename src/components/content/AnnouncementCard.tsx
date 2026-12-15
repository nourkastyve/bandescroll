import Link from "next/link";
import Image from "next/image";
import { formatDate } from "@/lib/utils";
import { publicObjectUrl } from "@/lib/minio";
import { FavoriteButton } from "@/components/content/FavoriteButton";

type Props = {
  item: {
    id: string;
    slug: string;
    title: string;
    summary: string | null;
    category: string | null;
    publishedAt: Date | null;
    pinned: boolean;
    media?: { objectKey: string; kind: string; bucket: string }[];
  };
  locale?: "fr" | "en";
  isFavorite?: boolean;
  showFavorite?: boolean;
};

function stampClass(category: string | null) {
  const c = (category || "").toLowerCase();
  if (c.includes("urgent") || c.includes("alerte")) return "stamp-red";
  if (c.includes("scolar") || c.includes("admin") || c.includes("bourse") || c.includes("examen")) return "stamp-ochre";
  return "stamp-green";
}

export function AnnouncementCard({ item, locale = "fr", isFavorite, showFavorite }: Props) {
  const t = {
    fr: { info: "Information", pinned: "Épinglée", official: "Annonce officielle", read: "Lire →" },
    en: { info: "Information", pinned: "Pinned", official: "Official announcement", read: "Read →" },
  }[locale];
  const cover = item.media?.find((m) => m.kind === "IMAGE");
  const coverUrl = cover ? publicObjectUrl(cover.objectKey) : null;
  return (
    <article className="card overflow-hidden">
      {coverUrl && (
        <Link href={`/annonces/${item.slug}`} className="block relative aspect-[16/9] bg-[#f0f0f3]">
          <Image src={coverUrl} alt="" fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" />
        </Link>
      )}
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`stamp ${stampClass(item.category)}`}>{item.category || t.info}</span>
            {item.pinned && <span className="stamp stamp-dark">{t.pinned}</span>}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-[var(--muted)] shrink-0">{formatDate(item.publishedAt) || "—"}</span>
            {showFavorite && <FavoriteButton contentId={item.id} initial={!!isFavorite} locale={locale} />}
          </div>
        </div>

        <h3 className="font-display text-[22px] leading-[1.2] mt-4 tracking-[-0.02em] text-[var(--text)]">
          <Link href={`/annonces/${item.slug}`} className="hover:text-[var(--accent)] transition-colors">
            {item.title}
          </Link>
        </h3>
        {item.summary && <p className="mt-2 text-[15px] leading-[1.6] text-[var(--muted)] line-clamp-2">{item.summary}</p>}

        <div className="mt-5 pt-4 border-t border-[var(--line-light)] flex items-center justify-between gap-3">
          <span className="text-[13px] text-[var(--muted)]">{t.official}</span>
          <Link href={`/annonces/${item.slug}`} className="text-[14px] font-medium text-[var(--accent)] hover:underline">
            {t.read}
          </Link>
        </div>
      </div>
    </article>
  );
}
