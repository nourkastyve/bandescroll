import Link from "next/link";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { ADMIN_ROLES, canManageSchools, canManageUsers, canPublish } from "@/lib/rbac";
import { getLocale, getMessages } from "@/i18n";
import { LanguageSwitch } from "./LanguageSwitch";
import { ProfileMenu } from "./ProfileMenu";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const locale = getLocale();
  const t = getMessages(locale);
  const isAdmin = !!user && ADMIN_ROLES.includes(user.role);

  const nav = isAdmin
    ? [
        { href: "/admin", label: t.nav.admin },
        { href: "/admin/contenus", label: t.admin.contents },
        ...(user && canManageSchools(user.role) ? [{ href: "/admin/ecoles", label: t.admin.schools }] : []),
        ...(user && canManageUsers(user.role) ? [{ href: "/admin/utilisateurs", label: t.admin.users }] : []),
      ]
    : [
        { href: "/annonces", label: t.nav.announcements },
        { href: "/evenements", label: t.nav.events },
        { href: "/stages", label: t.nav.internships },
      ];

  return (
    <header className="sticky top-0 z-40 bg-[rgba(245,245,247,0.82)] backdrop-blur-xl border-b border-[var(--line-light)]">
      <div className="container-shell min-h-[64px] py-2 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 shrink-0">
          <span className="w-9 h-9 rounded-[10px] bg-[var(--text)] text-white grid place-items-center text-[13px] font-semibold shrink-0">B</span>
          <span className="min-w-0">
            <span className="block text-[17px] font-semibold tracking-[-0.02em] text-[var(--text)] leading-tight">{t.brand}</span>
            <span className="hidden sm:block text-[12px] text-[var(--muted)] leading-tight">{t.brandTag}</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-5" aria-label="Navigation principale">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-[14px] text-[var(--muted)] hover:text-[var(--text)] transition-colors whitespace-nowrap">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          {isAdmin && user && canPublish(user.role) && (
            <Link href="/admin/contenus/nouveau" className="w-10 h-10 rounded-full bg-[var(--text)] text-white grid place-items-center hover:opacity-90" aria-label={t.admin.new} title={t.admin.new}>
              <Plus size={18} aria-hidden />
            </Link>
          )}
          <LanguageSwitch locale={locale} />
          {user ? (
            <ProfileMenu
              name={user.name}
              role={user.role}
              locale={locale}
              canAdmin={isAdmin}
              canManageSchools={canManageSchools(user.role)}
              canManageUsers={canManageUsers(user.role)}
              labels={{ profile: t.auth.profile, logout: t.auth.logout, favorites: t.favorites.title, admin: t.nav.admin, schools: t.admin.schools, users: t.admin.users, newContent: t.admin.new }}
            />
          ) : (
            <Link href="/connexion" className="btn btn-primary !min-h-[40px] !px-4 !text-[14px]">{t.auth.login}</Link>
          )}
        </div>
      </div>

      <div className="md:hidden border-t border-[var(--line-light)]">
        <nav className="container-shell flex gap-4 overflow-x-auto py-2 no-scrollbar" aria-label="Navigation mobile">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-[13px] text-[var(--muted)] hover:text-[var(--text)] whitespace-nowrap py-1">
              {item.label}
            </Link>
          ))}
          {!isAdmin && <Link href="/a-propos" className="text-[13px] text-[var(--muted)] hover:text-[var(--text)] whitespace-nowrap py-1">{locale === "fr" ? "À propos" : "About"}</Link>}
        </nav>
      </div>
    </header>
  );
}
