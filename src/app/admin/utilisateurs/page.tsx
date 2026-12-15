import { redirect } from "next/navigation";
import { requireRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { getLocale, getMessages } from "@/i18n";
import { UserCreateForm } from "@/components/admin/UserCreateForm";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const { user, error } = await requireRole(["SUPER_ADMIN", "SCHOOL_ADMIN"]);
  if (error) redirect("/connexion");
  const t = getMessages(getLocale());

  const schools = user.role === "SUPER_ADMIN"
    ? await prisma.school.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, code: true } })
    : [];

  const where = user.role === "SUPER_ADMIN" ? {} : { schoolId: user.schoolId };
  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, name: true, role: true, isActive: true, createdAt: true, school: { select: { name: true, code: true } } },
  });

  return (
    <div className="container-shell py-10">
      <div className="max-w-3xl">
        <p className="text-[14px] font-medium text-[var(--muted)] mb-3">{t.nav.admin}</p>
        <h1 className="font-display text-[36px] tracking-[-0.03em] mb-2">{t.admin.users}</h1>
        <p className="text-[15px] text-[var(--muted)] mb-8">
          {user.role === "SUPER_ADMIN"
            ? "Créer un admin d'école, ou des comptes service/association/entreprise."
            : "Créer des comptes sous-admin pour votre école (service, association, entreprise)."}
        </p>
        <UserCreateForm role={user.role} schools={schools} />
      </div>

      <div className="mt-10 card overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--line-light)]">
          <h2 className="font-display text-[22px]">Comptes</h2>
        </div>
        <div className="divide-y divide-[var(--line-light)]">
          {users.length === 0 ? <p className="p-5 text-[var(--muted)]">Aucun utilisateur.</p> : users.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold truncate">{u.name}</p>
                <p className="text-[13px] text-[var(--muted)] mt-1">{u.role}{u.school ? ` · ${u.school.name}` : ""}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${u.isActive ? "bg-[#eef8f2] text-[#1f7a45]" : "bg-[#f0f0f3] text-[#6e6e73]"}`}>{u.isActive ? "Actif" : "Inactif"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
