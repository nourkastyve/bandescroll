import Link from "next/link";
import { getLocale } from "@/i18n";

export function SiteFooter() {
  const locale = getLocale();
  const fr = locale === "fr";
  return (
    <footer className="border-t border-[var(--line-light)] bg-[var(--bg)] mt-16">
      <div className="container-shell py-10 grid gap-8 md:grid-cols-3">
        <div>
          <p className="text-[17px] font-semibold tracking-[-0.02em]">Babillard Campus</p>
          <p className="mt-3 text-[14px] leading-[1.6] text-[var(--muted)] max-w-xs">
            {fr
              ? "Les annonces officielles, les événements et les offres de stage du campus, au même endroit."
              : "Official announcements, events, and internship offers on campus, in one place."}
          </p>
        </div>
        <div>
          <p className="text-[12px] font-semibold text-[var(--muted)] mb-3">{fr ? "Rubriques" : "Sections"}</p>
          <ul className="space-y-2 text-[14px]">
            <li><Link href="/annonces" className="text-[var(--muted)] hover:text-[var(--text)]">{fr ? "Annonces" : "Announcements"}</Link></li>
            <li><Link href="/evenements" className="text-[var(--muted)] hover:text-[var(--text)]">{fr ? "Événements" : "Events"}</Link></li>
            <li><Link href="/stages" className="text-[var(--muted)] hover:text-[var(--text)]">{fr ? "Stages" : "Internships"}</Link></li>
            <li><Link href="/a-propos" className="text-[var(--muted)] hover:text-[var(--text)]">{fr ? "À propos" : "About"}</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[12px] font-semibold text-[var(--muted)] mb-3">{fr ? "Accès" : "Access"}</p>
          <p className="text-[14px] leading-[1.6] text-[var(--muted)]">
            {fr
              ? "Annonces et événements en accès libre. Les offres de stage nécessitent une connexion."
              : "Announcements and events are public. Internship details require sign-in."}
          </p>
          <p className="text-[12px] text-[var(--muted)] mt-5">© {new Date().getFullYear()} Campus</p>
        </div>
      </div>
    </footer>
  );
}
