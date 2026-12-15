import { listPublished } from "@/server/content";
import { EventJournalCard } from "@/components/content/EventJournalCard";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { getLocale, getMessages } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteIds } from "@/server/favorites";

export const dynamic = "force-dynamic";
type SP = { q?: string; cursor?: string; category?: string };

export default async function EvenementsPage({ searchParams }: { searchParams: SP }) {
  const locale = getLocale();
  const t = getMessages(locale);
  const user = await getCurrentUser();
  const data = await listPublished("EVENT", { q: searchParams.q || null, cursor: searchParams.cursor || null, category: searchParams.category || null });
  const favIds = await getFavoriteIds(user?.id);
  return (
    <div className="container-shell py-10 sm:py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-[14px] font-medium text-[var(--muted)] mb-3">{t.home.events}</p>
        <h1 className="font-display text-[40px] sm:text-[52px] tracking-[-0.03em]">{t.events.title}</h1>
        <p className="text-[16px] text-[var(--muted)] mt-3 max-w-2xl">{t.events.lead}</p>
      </div>

      <form className="card p-4 mb-8 grid gap-3 md:grid-cols-[1fr_220px_auto]">
        <input name="q" defaultValue={searchParams.q || ""} placeholder={t.events.search} className="input" />
        <input name="category" defaultValue={searchParams.category || ""} placeholder="Catégorie / Category" className="input" />
        <button className="btn btn-primary" type="submit">{t.common.filter}</button>
      </form>

      {data.items.length === 0 ? (
        <EmptyState title={t.common.noResults} hint={t.events.emptyHint} />
      ) : (
        <div className="space-y-5">
          {data.items[0] && <EventJournalCard item={data.items[0]} featured locale={locale} showFavorite={!!user} isFavorite={favIds.has(data.items[0].id)} />}
          {data.items.length > 1 && (
            <div className="grid gap-5 md:grid-cols-2">
              {data.items.slice(1).map((item) => <EventJournalCard key={item.id} item={item} locale={locale} showFavorite={!!user} isFavorite={favIds.has(item.id)} />)}
            </div>
          )}
        </div>
      )}

      <Pagination nextCursor={data.nextCursor} hasMore={data.hasMore} basePath="/evenements" searchParams={{ q: searchParams.q, category: searchParams.category }} />
    </div>
  );
}
