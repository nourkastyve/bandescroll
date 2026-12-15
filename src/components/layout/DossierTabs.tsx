"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Megaphone, CalendarDays, Briefcase } from "lucide-react";

const tabs = [
  { href: "/annonces", label: "Annonces", icon: Megaphone },
  { href: "/evenements", label: "Événements", icon: CalendarDays },
  { href: "/stages", label: "Stages", icon: Briefcase },
];

export function DossierTabs() {
  const pathname = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 grid grid-cols-3 border-t border-[var(--line-light)] bg-[rgba(255,255,255,0.9)] backdrop-blur-xl" aria-label="Navigation mobile">
      {tabs.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(tab.href + "/") || (tab.href === "/annonces" && pathname === "/");
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`min-h-[56px] px-2 py-2 flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
              active ? "text-[var(--accent)]" : "text-[var(--muted)]"
            }`}
          >
            <Icon size={20} strokeWidth={1.8} aria-hidden />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
