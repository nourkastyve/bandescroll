import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { listPublished } from "@/server/content";
import { AnnouncementCard } from "@/components/content/AnnouncementCard";
import { EventJournalCard } from "@/components/content/EventJournalCard";
import { InternshipCard } from "@/components/content/InternshipCard";
import { getLocale, getMessages } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteIds } from "@/server/favorites";
import { ADMIN_ROLES } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const locale = getLocale();
  const t = getMessages(locale);
  const user = await getCurrentUser();
  const schoolId = user?.schoolId ?? null;
  const canManage = !!user && ADMIN_ROLES.includes(user.role);
  const [ann, ev, st, favIds] = await Promise.all([
    listPublished("ANNOUNCEMENT", { limit: 3 }),
    listPublished("EVENT", { limit: 3 }),
    listPublished("INTERNSHIP", { limit: 3, schoolId }),
    getFavoriteIds(user?.id),
  ]);

  return (
    <>
      <section className="border-b border-[var(--line-light)] bg-white">
        <div className="container-shell py-14 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-[14px] font-medium text-[var(--muted)] mb-4">{t.home.eyebrow}</p>
            <h1 className="font-display text-[42px] sm:text-[60px] leading-[1.06] tracking-[-0.03em] text-[var(--text)]">
              {t.home.title}
              <span className="text-[var(--muted)]"> {t.home.titleMuted}</span>
            </h1>
            <p className="mt-5 text-[17px] sm:text-[19px] leading-[1.7] text-[var(--muted)] max-w-2xl">
              {t.home.lead}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {canManage ? (
                <>
                  <Link href="/admin/contenus/nouveau" className="btn btn-primary"><Plus size={16} aria-hidden /> {t.admin.new}</Link>
                  <Link href="/admin" className="btn btn-outline">{t.nav.admin}</Link>
                </>
              ) : (
                <>
                  <Link href="/annonces" className="btn btn-primary">{t.home.ctaAnnouncements}</Link>
                  <Link href="/stages" className="btn btn-outline">{t.home.internships}</Link>
                </>
              )}
            </div>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-6 max-w-xl">
            {[
              { n: "01", label: t.home.announcements },
              { n: "02", label: t.home.events },
              { n: "03", label: t.home.internships },
            ].map((s) => (
              <div key={s.n} className="pt-4 border-t border-[var(--line)]">
                <p className="text-[13px] font-medium text-[var(--muted)] mb-1">{s.n}</p>
                <p className="text-[15px] font-medium text-[var(--text)]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section title={t.home.announcements} subtitle={t.home.latestAnnouncements} href="/annonces" link={t.home.seeAll}>
        <div className="grid gap-5 md:grid-cols-3">
          {ann.items.map((item) => <AnnouncementCard key={item.id} item={item} locale={locale} showFavorite={!!user} isFavorite={favIds.has(item.id)} />)}
          {ann.items.length === 0 && <EmptyInline text={t.home.noAnnouncements} />}
        </div>
      </Section>

      <Section title={t.home.events} subtitle={t.home.latestEvents} href="/evenements" link={t.home.seeAll} tone="soft">
        <div className="space-y-5">
          {ev.items[0] && <EventJournalCard item={ev.items[0]} featured locale={locale} showFavorite={!!user} isFavorite={favIds.has(ev.items[0].id)} />}
          {ev.items.length > 1 && (
            <div className="grid gap-5 md:grid-cols-2">
              {ev.items.slice(1).map((item) => <EventJournalCard key={item.id} item={item} locale={locale} showFavorite={!!user} isFavorite={favIds.has(item.id)} />)}
            </div>
          )}
          {ev.items.length === 0 && <EmptyInline text={t.home.noEvents} />}
        </div>
      </Section>

      <Section title={t.home.internships} subtitle={t.home.latestInternships} href="/stages" link={t.home.seeAll}>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {st.items.map((item) => <InternshipCard key={item.id} item={item} locale={locale} showFavorite={!!user} isFavorite={favIds.has(item.id)} />)}
          {st.items.length === 0 && <EmptyInline text={t.home.noInternships} />}
        </div>
      </Section>
    </>
  );
}

function Section({ title, subtitle, href, link, tone, children }: { title: string; subtitle: string; href: string; link: string; tone?: "soft"; children: React.ReactNode }) {
  return (
    <section className={tone === "soft" ? "bg-[var(--bg)] border-y border-[var(--line-light)]" : "bg-white"}>
      <div className="container-shell py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-8 flex-wrap">
          <div>
            <h2 className="font-display text-[32px] sm:text-[40px] tracking-[-0.02em] text-[var(--text)]">{title}</h2>
            <p className="text-[15px] text-[var(--muted)] mt-2 max-w-xl">{subtitle}</p>
          </div>
          <Link href={href} className="inline-flex items-center gap-2 text-[15px] font-medium text-[var(--accent)] hover:underline shrink-0">
            {link} <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
        {children}
      </div>
    </section>
  );
}

function EmptyInline({ text }: { text: string }) {
  return <p className="text-[var(--muted)] py-8">{text}</p>;
}
