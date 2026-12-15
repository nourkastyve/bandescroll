"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ContentType = "ANNOUNCEMENT" | "EVENT" | "INTERNSHIP";
type School = { id: string; name: string; code: string };

export function NewContentForm({ role, schools }: { role: string; schools: School[] }) {
  const router = useRouter();
  const [type, setType] = useState<ContentType>("ANNOUNCEMENT");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError(null); setMessage(null);
    const form = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = { type };
    for (const [k, v] of Array.from(form.entries())) {
      if (k === "files" || k === "visibleSchoolIds") continue;
      if (typeof v === "string" && v.trim() !== "") payload[k] = v;
    }
    const visibleSchoolIds = form.getAll("visibleSchoolIds").map(String).filter(Boolean);
    if (visibleSchoolIds.length) payload.visibleSchoolIds = visibleSchoolIds;
    // date inputs -> ISO
    for (const k of ["startAt", "endAt", "deadlineAt", "expiresAt"]) {
      if (payload[k]) payload[k] = new Date(String(payload[k])).toISOString();
    }

    try {
      const res = await fetch("/api/admin/contents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erreur"); return; }
      const contentId = data.content.id;

      // Upload files if present
      const files = (form.getAll("files") as File[]).filter((f) => f && f.size > 0);
      for (const file of files) {
        const fd = new FormData();
        fd.set("file", file);
        fd.set("contentId", contentId);
        if (file.type === "application/pdf") fd.set("kind", "PDF");
        else if (type === "INTERNSHIP" && file.name.toLowerCase().includes("logo")) fd.set("kind", "LOGO");
        else fd.set("kind", "IMAGE");
        const up = await fetch("/api/admin/media/upload", { method: "POST", body: fd });
        if (!up.ok) {
          const ud = await up.json().catch(() => ({}));
          setMessage(`Contenu créé, mais un fichier a échoué: ${ud.error || file.name}`);
        }
      }

      if (!message) setMessage("Brouillon créé avec succès.");
      router.push("/admin/contenus");
      router.refresh();
    } catch {
      setError("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 space-y-5">
      <div>
        <label className="label">Type de contenu</label>
        <div className="grid grid-cols-3 gap-2">
          {([["ANNOUNCEMENT", "Annonce"], ["EVENT", "Événement"], ["INTERNSHIP", "Stage"]] as const).map(([v, label]) => (
            <button key={v} type="button" onClick={() => setType(v)} className={`btn ${type === v ? "btn-primary" : "btn-outline"} !min-h-[44px]`}>{label}</button>
          ))}
        </div>
      </div>

      <Field label="Titre *" name="title" required placeholder="Titre clair et précis" />
      <Field label="Résumé" name="summary" placeholder="Une phrase d'accroche (affichée dans les cartes)" />
      <div>
        <label className="label" htmlFor="body">Contenu / Description</label>
        <textarea id="body" name="body" className="input min-h-[160px] py-3" placeholder="Détails..." />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Catégorie" name="category" placeholder="Ex: Scolarité, Vie associative" />
        <Field label="Lieu" name="location" placeholder="Campus, salle, ville..." />
      </div>

      {type === "EVENT" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Début" name="startAt" type="datetime-local" />
          <Field label="Fin" name="endAt" type="datetime-local" />
        </div>
      )}

      {type === "INTERNSHIP" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Entreprise" name="companyName" placeholder="Nom de l'entreprise" />
            <Field label="Domaine" name="domain" placeholder="Ex: Informatique, Génie civil" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Durée" name="duration" placeholder="Ex: 3 mois" />
            <Field label="Date limite" name="deadlineAt" type="datetime-local" />
          </div>
          <Field label="Contact (email / tel / lien)" name="contact" placeholder="recrutement@entreprise.com" />
        </>
      )}

      <Field label="Date d'expiration (optionnel)" name="expiresAt" type="datetime-local" />

      {type === "INTERNSHIP" && (role === "SUPER_ADMIN" || role === "SCHOOL_ADMIN" || role === "COMPANY") && schools.length > 0 && (
        <div>
          <label className="label">Écoles visibles (optionnel)</label>
          <p className="text-xs text-[var(--muted)] mb-3">Si aucune école n&apos;est sélectionnée, l&apos;offre reste visible à tous. Sélectionnez pour cibler des écoles.</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {schools.map((s) => (
              <label key={s.id} className="flex items-center gap-2 text-[14px] text-[var(--text)]">
                <input type="checkbox" name="visibleSchoolIds" value={s.id} className="h-4 w-4" />
                <span>{s.name} <span className="text-[var(--muted)]">({s.code})</span></span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="label" htmlFor="files">Images / PDF (compression automatique)</label>
        <input id="files" name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,application/pdf" className="block w-full text-sm text-[var(--muted)] file:mr-4 file:rounded-full file:border-0 file:bg-[var(--paper-warm)] file:px-4 file:py-2 file:font-semibold file:text-[var(--forest)] hover:file:bg-[#e8e1d7]" />
        <p className="text-xs text-[var(--muted)] mt-2">Images converties en WebP (max 1600px). PDF compressé. Max 10 Mo/image, 15 Mo/PDF.</p>
      </div>

      {error && <p className="text-sm text-[#a1422a] bg-[#fbeae6] border border-[#f2d4cd] rounded-lg px-3 py-2">{error}</p>}
      {message && <p className="text-sm text-[var(--forest)] bg-[#edf5f1] border border-[#d4e6dc] rounded-lg px-3 py-2">{message}</p>}

      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Enregistrement..." : "Enregistrer en brouillon"}</button>
      </div>
    </form>
  );
}

function Field({ label, name, type = "text", required, placeholder }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} required={required} placeholder={placeholder} className="input" />
    </div>
  );
}
