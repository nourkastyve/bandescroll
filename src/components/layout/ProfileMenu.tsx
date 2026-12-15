"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { User, LogOut, Bookmark, LayoutGrid, School, Users, Plus } from "lucide-react";

type Props = {
  name: string;
  role: string;
  locale: "fr" | "en";
  labels: { profile: string; logout: string; favorites: string; admin: string; schools: string; users: string; newContent: string };
  canAdmin: boolean;
  canManageSchools: boolean;
  canManageUsers: boolean;
};

export function ProfileMenu({ name, role, labels, canAdmin, canManageSchools, canManageUsers }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-10 h-10 rounded-full border border-[var(--line)] bg-[var(--surface)] grid place-items-center text-[var(--text)] hover:bg-[#f0f0f3]"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={labels.profile}
      >
        <User size={18} aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-72 card p-2 z-50 shadow-[0_12px_40px_rgba(0,0,0,0.10)]" role="menu">
          <div className="px-3 py-3 border-b border-[var(--line-light)] mb-1">
            <p className="text-[14px] font-semibold text-[var(--text)] truncate">{name}</p>
            <p className="text-[12px] text-[var(--muted)] mt-0.5">{role}</p>
          </div>
          {canAdmin && (
            <div className="py-1 border-b border-[var(--line-light)] mb-1">
              <Link href="/admin/contenus/nouveau" className="flex items-center gap-2 px-3 py-2.5 text-[14px] rounded-[10px] hover:bg-[#f5f5f7]" onClick={() => setOpen(false)}>
                <Plus size={16} aria-hidden /> {labels.newContent}
              </Link>
              <Link href="/admin" className="flex items-center gap-2 px-3 py-2.5 text-[14px] rounded-[10px] hover:bg-[#f5f5f7]" onClick={() => setOpen(false)}>
                <LayoutGrid size={16} aria-hidden /> {labels.admin}
              </Link>
              {canManageSchools && (
                <Link href="/admin/ecoles" className="flex items-center gap-2 px-3 py-2.5 text-[14px] rounded-[10px] hover:bg-[#f5f5f7]" onClick={() => setOpen(false)}>
                  <School size={16} aria-hidden /> {labels.schools}
                </Link>
              )}
              {canManageUsers && (
                <Link href="/admin/utilisateurs" className="flex items-center gap-2 px-3 py-2.5 text-[14px] rounded-[10px] hover:bg-[#f5f5f7]" onClick={() => setOpen(false)}>
                  <Users size={16} aria-hidden /> {labels.users}
                </Link>
              )}
            </div>
          )}
          <Link href="/favoris" className="flex items-center gap-2 px-3 py-2.5 text-[14px] rounded-[10px] hover:bg-[#f5f5f7]" onClick={() => setOpen(false)}>
            <Bookmark size={16} aria-hidden /> {labels.favorites}
          </Link>
          <form action="/api/auth/logout" method="post" className="mt-1 border-t border-[var(--line-light)] pt-1">
            <button type="submit" className="w-full flex items-center gap-2 px-3 py-2.5 text-[14px] rounded-[10px] hover:bg-[#f5f5f7] text-left">
              <LogOut size={16} aria-hidden /> {labels.logout}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
