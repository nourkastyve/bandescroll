"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type School = { id: string; name: string; code: string };

export function UserCreateForm({ role, schools }: { role: string; schools: School[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSuper = role === "SUPER_ADMIN";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError(null);
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      matricule: String(form.get("matricule") || ""),
      role: String(form.get("role") || ""),
      schoolId: String(form.get("schoolId") || "") || null,
    };
    const res = await fetch("/api/admin/users", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(payload) });
    const data = await res.json().catch(()=>({}));
    setLoading(false);
    if (!res.ok) { setError(data.error || "Erreur"); return; }
    (e.target as HTMLFormElement).reset();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Nom du compte</label>
          <input id="name" name="name" className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="matricule">Matricule / mot de passe initial</label>
          <input id="matricule" name="matricule" className="input" required minLength={4} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="role">Rôle</label>
          <select id="role" name="role" className="input" defaultValue={isSuper ? "SCHOOL_ADMIN" : "SERVICE"}>
            {isSuper && <option value="SCHOOL_ADMIN">Admin école</option>}
            <option value="SERVICE">Service / département</option>
            <option value="ASSOCIATION">Association</option>
            <option value="COMPANY">Entreprise</option>
          </select>
        </div>
        {isSuper && (
          <div>
            <label className="label" htmlFor="schoolId">École</label>
            <select id="schoolId" name="schoolId" className="input" required>
              <option value="">Sélectionner une école</option>
              {schools.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
        )}
      </div>
      {error && <p className="text-sm text-[#b42318]">{error}</p>}
      <button className="btn btn-primary" disabled={loading} type="submit">{loading ? "..." : "Créer le compte"}</button>
    </form>
  );
}
