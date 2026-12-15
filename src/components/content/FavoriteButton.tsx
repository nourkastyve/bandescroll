"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";

export function FavoriteButton({ contentId, initial, locale = "fr" }: { contentId: string; initial: boolean; locale?: "fr" | "en" }) {
  const [saved, setSaved] = useState(initial);
  const [loading, setLoading] = useState(false);
  const label = saved ? (locale === "en" ? "Saved" : "Enregistré") : (locale === "en" ? "Save" : "Enregistrer");

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch("/api/favorites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentId }),
      });
      if (res.ok) {
        const data = await res.json();
        setSaved(!!data.saved);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`w-9 h-9 rounded-full border grid place-items-center transition-colors ${saved ? "bg-[#eaf3ff] border-[#cfe2ff] text-[var(--accent)]" : "bg-white border-[var(--line-light)] text-[var(--muted)] hover:text-[var(--text)]"}`}
    >
      <Bookmark size={16} fill={saved ? "currentColor" : "none"} aria-hidden />
    </button>
  );
}
