import { redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { getLocale, getMessages } from "@/i18n";
import { SchoolCreateForm } from "@/components/admin/SchoolCreateForm";

export const dynamic = "force-dynamic";

export default async function SchoolsPage() {
  const { error } = await requireRole(["SUPER_ADMIN"]);
  if (error) redirect("/connexion");
  const t = getMessages(getLocale());
  const schools = await prisma.school.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { users: true } } } });

  return (
    <div className="container-shell py-10">
      <div className="max-w-3xl">
        <p className="text-[14px] font-medium text-[var(--muted)] mb-3">{t.nav.admin}</p>
        <h1 className="font-display text-[36px] tracking-[-0.03em] mb-2">{t.admin.schools}</h1>
        <p className="text-[15px] text-[var(--muted)] mb-8">Créer une école, puis créer un compte administrateur pour cette école.</p>
        <SchoolCreateForm />
      </div>

      <div className="mt-10 card overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--line-light)]">
          <h2 className="font-display text-[22px]">Écoles</h2>
        </div>
        <div className="divide-y divide-[var(--line-light)]">
          {schools.length === 0 ? <p className="p-5 text-[var(--muted)]">Aucune école.</p> : schools.map((s) => (
            <div key={s.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold">{s.name}</p>
                <p className="text-[13px] text-[var(--muted)] mt-1">{s.code}{s.city ? ` · ${s.city}` : ""} · {s._count.users} utilisateurs</p>
              </div>
              <span className="text-[12px] text-[var(--muted)] font-mono">{s.id.slice(0, 8)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
