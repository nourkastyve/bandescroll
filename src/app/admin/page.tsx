import Link from "next/link";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { Plus, FileText, CalendarDays, Briefcase, School, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { getLocale, getMessages } from "@/i18n";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { user, error } = await requireRole(ADMIN_ROLES);
  if (error) redirect("/connexion");
  const t = getMessages(getLocale());

  const whereBase =
    user.role === "SUPER_ADMIN" ? {} :
    user.role === "SCHOOL_ADMIN" ? { schoolId: user.schoolId } :
    { authorId: user.id };

  const [annCount, evCount, stCount, recent] = await Promise.all([
    prisma.content.count({ where: { ...whereBase, type: "ANNOUNCEMENT" } }),
    prisma.content.count({ where: { ...whereBase, type: "EVENT" } }),
    prisma.content.count({ where: { ...whereBase, type: "INTERNSHIP" } }),
    prisma.content.findMany({
      where: whereBase,
      orderBy: { updatedAt: "desc" },
      take: 10,
      include: { author: { select: { name: true } } },
    }),
  ]);

  const cards = [
    { label: t.home.announcements, count: annCount, icon: FileText, href: "/admin/contenus?type=ANNOUNCEMENT" },
    { label: t.home.events, count: evCount, icon: CalendarDays, href: "/admin/contenus?type=EVENT" },
    { label: t.home.internships, count: stCount, icon: Briefcase, href: "/admin/contenus?type=INTERNSHIP" },
  ];

  return (
    <div className="container-shell py-10">
      <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
        <div>
          <p className="text-[14px] font-medium text-[var(--muted)] mb-3">{t.nav.admin}</p>
          <h1 className="font-display text-[36px] sm:text-[44px] tracking-[-0.03em]">{t.admin.dashboard}</h1>
          <p className="text-[var(--muted)] mt-2">{user.name} · {user.role}{user.school?.name ? ` · ${user.school.name}` : ""}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {(user.role === "SUPER_ADMIN") && <Link href="/admin/ecoles" className="btn btn-outline !min-h-[44px]"><School size={16} /> {t.admin.schools}</Link>}
          {(user.role === "SUPER_ADMIN" || user.role === "SCHOOL_ADMIN") && <Link href="/admin/utilisateurs" className="btn btn-outline !min-h-[44px]"><Users size={16} /> {t.admin.users}</Link>}
          <Link href="/admin/contenus/nouveau" className="btn btn-primary"><Plus size={16} /> {t.admin.new}</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-10">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} href={c.href} className="card p-5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-shadow">
              <Icon className="text-[var(--muted)]" size={22} />
              <p className="font-display text-3xl mt-3">{c.count}</p>
              <p className="text-sm text-[var(--muted)]">{c.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--line-light)] flex items-center justify-between gap-4">
          <h2 className="font-display text-[22px]">{t.admin.contents}</h2>
          <Link href="/admin/contenus" className="text-sm font-medium text-[var(--accent)] hover:underline">{t.home.seeAll}</Link>
        </div>
        <div className="divide-y divide-[var(--line-light)]">
          {recent.length === 0 ? (
            <p className="p-5 text-[var(--muted)]">{t.common.noResults}</p>
          ) : recent.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold truncate">{item.title}</p>
                <p className="text-xs text-[var(--muted)] mt-1">{item.type} · {item.status} · {item.author.name}</p>
              </div>
              <StatusBadge status={item.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-[#f0f0f3] text-[#6e6e73]",
    PUBLISHED: "bg-[#eef8f2] text-[#1f7a45]",
    EXPIRED: "bg-[#fff6ea] text-[#b35a00]",
    ARCHIVED: "bg-[#fdebec] text-[#b42318]",
  };
  return <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${styles[status] || styles.DRAFT}`}>{status}</span>;
}
