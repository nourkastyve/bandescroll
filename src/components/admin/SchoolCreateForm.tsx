"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function SchoolCreateForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError(null);
    const form = new FormData(e.currentTarget);
    const payload = { name: String(form.get("name")||""), code: String(form.get("code")||""), city: String(form.get("city")||"") };
    const res = await fetch("/api/admin/schools", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(payload) });
    const data = await res.json().catch(()=>({}));
    setLoading(false);
    if (!res.ok) { setError(data.error || "Erreur"); return; }
    (e.target as HTMLFormElement).reset();
    router.refresh();
  }
  return (
    <form onSubmit={onSubmit} className="card p-6 space-y-4">
      <div>
        <label className="label" htmlFor="name">Nom de l&apos;école</label>
        <input id="name" name="name" className="input" required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="code">Code</label>
          <input id="code" name="code" className="input" placeholder="ENSPD" required />
        </div>
        <div>
          <label className="label" htmlFor="city">Ville (optionnel)</label>
          <input id="city" name="city" className="input" />
        </div>
      </div>
      {error && <p className="text-sm text-[#b42318]">{error}</p>}
      <button className="btn btn-primary" disabled={loading} type="submit">{loading ? "..." : "Créer l'école"}</button>
    </form>
  );
}
