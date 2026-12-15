import { redirect } from "next/navigation";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { NewContentForm } from "@/components/admin/NewContentForm";

export default async function NewContentPage() {
  const { user, error } = await requireRole(ADMIN_ROLES);
  if (error) redirect("/connexion");
  const schools = await prisma.school.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, code: true } });
  return (
    <div className="container-shell py-10">
      <div className="max-w-3xl">
        <p className="text-[14px] font-medium text-[var(--muted)] mb-3">Administration</p>
        <h1 className="font-display text-[36px] tracking-[-0.03em] mb-2">Nouveau contenu</h1>
        <p className="text-[15px] text-[var(--muted)] mb-8">Créer une annonce, un événement ou une offre de stage. Le contenu sera enregistré en brouillon.</p>
        <NewContentForm role={user.role} schools={schools} />
      </div>
    </div>
  );
}
