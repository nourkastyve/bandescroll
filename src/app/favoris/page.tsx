import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLocale, getMessages } from "@/i18n";
import { AnnouncementCard } from "@/components/content/AnnouncementCard";
import { EventJournalCard } from "@/components/content/EventJournalCard";
import { InternshipCard } from "@/components/content/InternshipCard";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion?next=/favoris");
  const locale = getLocale();
  const t = getMessages(locale);

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      content: {
        include: { media: { take: 1, where: { kind: { in: ["IMAGE", "LOGO"] } }, select: { objectKey: true, kind: true, bucket: true } } },
      },
    },
  });

  const items = favorites.map((f) => f.content).filter((c) => c.status === "PUBLISHED");

  return (
    <div className="container-shell py-10 md:py-14">
      <div className="max-w-2xl mb-8">
        <p className="text-[14px] font-medium text-[var(--muted)] mb-3">{t.auth.profile}</p>
        <h1 className="font-display text-[40px] sm:text-[48px] tracking-[-0.03em]">{t.favorites.title}</h1>
        <p className="mt-3 text-[17px] leading-[1.6] text-[var(--muted)]">{t.favorites.lead}</p>
      </div>

      {items.length === 0 ? (
        <EmptyState title={t.favorites.empty} hint={t.favorites.emptyHint} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            if (item.type === "EVENT") return <EventJournalCard key={item.id} item={item} locale={locale} isFavorite showFavorite />;
            if (item.type === "INTERNSHIP") return <InternshipCard key={item.id} item={item} locale={locale} isFavorite showFavorite />;
            return <AnnouncementCard key={item.id} item={item} locale={locale} isFavorite showFavorite />;
          })}
        </div>
      )}
    </div>
  );
}
