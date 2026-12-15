import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole, ADMIN_ROLES } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminContentsPage({ searchParams }: { searchParams: { type?: string } }) {
  const { user, error } = await requireRole(ADMIN_ROLES);
  if (error) redirect("/connexion");
  const type = (["ANNOUNCEMENT", "EVENT", "INTERNSHIP"] as const).includes(
    (searchParams.type || "") as "ANNOUNCEMENT" | "EVENT" | "INTERNSHIP"
  )
    ? (searchParams.type as "ANNOUNCEMENT" | "EVENT" | "INTERNSHIP")
    : undefined;
  const items = await prisma.content.findMany({
    where: { ...((user.role === "SUPER_ADMIN" || user.role === "SCHOOL_ADMIN") ? {} : { authorId: user.id }), ...(type ? { type } : {}) },
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: { author: { select: { name: true } }, _count: { select: { media: true } } },
  });

  return (
    <div className="container-shell py-10">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <p className="section-label mb-3">Administration</p>
          <h1 className="font-display text-4xl">Contenus</h1>
        </div>
        <Link href="/admin/contenus/nouveau" className="btn btn-primary"><Plus size={16} /> Nouveau</Link>
      </div>

      <div className="flex gap-2 flex-wrap mb-6">
        {[["Tous", ""], ["Annonces", "ANNOUNCEMENT"], ["Événements", "EVENT"], ["Stages", "INTERNSHIP"]].map(([label, t]) => (
          <Link key={label} href={t ? `/admin/contenus?type=${t}` : "/admin/contenus"} className={`chip ${(searchParams.type || "") === t ? "!bg-[var(--forest)] !text-white" : ""}`}>{label}</Link>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="divide-y divide-[var(--line)]">
          {items.length === 0 ? <p className="p-5 text-[var(--muted)]">Aucun contenu.</p> : items.map((item) => (
            <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold truncate">{item.title}</p>
                <p className="text-xs text-[var(--muted)] mt-1">{item.type} · {item.status} · {item.author.name} · {item._count.media} média(s)</p>
              </div>
              <div className="flex items-center gap-2">
                <form action={`/api/admin/contents/${item.id}/publish`} method="post">
                  <button className="btn btn-outline !min-h-[36px] !px-3 text-xs" type="submit">Publier</button>
                </form>
                <form action={`/api/admin/contents/${item.id}/expire`} method="post">
                  <button className="btn btn-outline !min-h-[36px] !px-3 text-xs" type="submit">Expirer</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
