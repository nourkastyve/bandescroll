import { listPublished } from "@/server/content";
import { AnnouncementCard } from "@/components/content/AnnouncementCard";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { getLocale, getMessages } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteIds } from "@/server/favorites";

export const dynamic = "force-dynamic";
type SP = { q?: string; cursor?: string; category?: string };

export default async function AnnoncesPage({ searchParams }: { searchParams: SP }) {
  const locale = getLocale();
  const t = getMessages(locale);
  const user = await getCurrentUser();
  const data = await listPublished("ANNOUNCEMENT", { q: searchParams.q || null, cursor: searchParams.cursor || null, category: searchParams.category || null });
  const favIds = await getFavoriteIds(user?.id);
  return (
    <div className="container-shell py-10 sm:py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-[14px] font-medium text-[var(--muted)] mb-3">{t.home.announcements}</p>
        <h1 className="font-display text-[40px] sm:text-[52px] tracking-[-0.03em]">{t.announcements.title}</h1>
        <p className="text-[16px] text-[var(--muted)] mt-3 max-w-2xl">{t.announcements.lead}</p>
      </div>

      <form className="card p-4 mb-8 grid gap-3 md:grid-cols-[1fr_220px_auto]">
        <input name="q" defaultValue={searchParams.q || ""} placeholder={t.announcements.search} className="input" />
        <input name="category" defaultValue={searchParams.category || ""} placeholder="Catégorie / Category" className="input" />
        <button className="btn btn-primary" type="submit">{t.common.filter}</button>
      </form>

      {data.items.length === 0 ? (
        <EmptyState title={t.common.noResults} hint={t.announcements.emptyHint} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((item) => <AnnouncementCard key={item.id} item={item} locale={locale} showFavorite={!!user} isFavorite={favIds.has(item.id)} />)}
        </div>
      )}

      <Pagination nextCursor={data.nextCursor} hasMore={data.hasMore} basePath="/annonces" searchParams={{ q: searchParams.q, category: searchParams.category }} />
    </div>
  );
}
