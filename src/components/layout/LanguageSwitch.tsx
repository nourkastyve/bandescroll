"use client";

import { usePathname } from "next/navigation";

export function LanguageSwitch({ locale }: { locale: "fr" | "en" }) {
  const pathname = usePathname();
  return (
    <form action="/api/locale" method="post" className="flex items-center">
      <input type="hidden" name="redirectTo" value={pathname || "/"} />
      <button
        type="submit"
        name="locale"
        value={locale === "fr" ? "en" : "fr"}
        className="min-h-[36px] px-2 text-[13px] font-medium text-[var(--muted)] hover:text-[var(--text)]"
        aria-label={locale === "fr" ? "Switch to English" : "Passer en français"}
      >
        {locale === "fr" ? "EN" : "FR"}
      </button>
    </form>
  );
}
