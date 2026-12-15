import { getLocale } from "@/i18n";

export default function AboutPage() {
  const locale = getLocale();
  const fr = locale === "fr";

  return (
    <div className="container-shell py-12 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-[14px] font-medium text-[var(--muted)] mb-3">{fr ? "À propos" : "About"}</p>
        <h1 className="font-display text-[40px] sm:text-[52px] tracking-[-0.03em] text-[var(--text)] mb-5">
          {fr ? "Le projet Babillard Campus." : "The Campus Board project."}
        </h1>
        <p className="text-[17px] leading-[1.8] text-[var(--muted)] max-w-2xl">
          {fr
            ? "Babillard Campus est une plateforme numérique pensée pour centraliser les annonces, événements et opportunités de stage au sein du campus. L’objectif est d’offrir une information claire, accessible et utile aux étudiants et aux services."
            : "Campus Board is a digital platform designed to centralize announcements, events, and internship opportunities on campus. The goal is to provide clear, accessible, and useful information for students and services."}
        </p>
      </div>

      <div className="mt-12 border-t border-[var(--line)] pt-10">
        <p className="text-[13px] font-medium tracking-[0.06em] uppercase text-[var(--muted)] mb-6">
          {fr ? "Équipe projet" : "Project team"}
        </p>
        <div className="card p-6 sm:p-8 max-w-3xl">
          <p className="text-[15px] text-[var(--muted)] mb-5">
            {fr
              ? "Étudiants en niveau 5, Cycle Ingénieur à l’École Nationale Supérieure Polytechnique de Douala."
              : "Level 5 engineering students at the National Higher Polytechnic School of Douala."}
          </p>
          <ul className="space-y-3">
            {[
              "EBOA EPEE STYVE AURELIEN",
              "TCHANA NGUINDJOU GEORFRIED RENEL",
              "AÏCHA MOHAMMED KABIR BAKO",
            ].map((name) => (
              <li key={name} className="flex items-start gap-3">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--text)] shrink-0" aria-hidden />
                <span className="text-[16px] sm:text-[17px] font-medium text-[var(--text)] tracking-[-0.01em]">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
