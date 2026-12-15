"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [matricule, setMatricule] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, matricule }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur");
        return;
      }
      router.push(nextPath || "/");
      router.refresh();
    } catch {
      setError("Erreur réseau / Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-6">
      <div className="flex gap-2 mb-6">
        <button type="button" onClick={() => setMode("login")} className={`btn !min-h-[40px] flex-1 ${mode === "login" ? "btn-primary" : "btn-outline"}`}>Connexion</button>
        <button type="button" onClick={() => setMode("register")} className={`btn !min-h-[40px] flex-1 ${mode === "register" ? "btn-primary" : "btn-outline"}`}>Créer un compte</button>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="name">Nom / Name</label>
          <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" required minLength={2} />
        </div>
        <div>
          <label className="label" htmlFor="matricule">Matricule (mot de passe)</label>
          <input id="matricule" type="password" className="input" value={matricule} onChange={(e) => setMatricule(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={4} />
        </div>
        {error && <p className="text-sm text-[#a1422a] bg-[#fbeae6] border border-[#f2d4cd] rounded-lg px-3 py-2">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? "..." : mode === "login" ? "Se connecter" : "Créer mon compte"}
        </button>
      </form>
      <p className="mt-4 text-xs text-[var(--muted)] leading-relaxed">
        Les comptes créés ici sont des comptes étudiants (consultation des offres). Les comptes éditeurs sont créés par l&apos;administrateur.
      </p>
    </div>
  );
}
