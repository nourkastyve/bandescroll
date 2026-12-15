import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function ConnexionPage({ searchParams }: { searchParams: { next?: string } }) {
  const user = await getCurrentUser();
  if (user) redirect(searchParams.next || "/");

  return (
    <div className="container-shell py-10 md:py-16">
      <div className="max-w-md mx-auto">
        <p className="section-label mb-3">Espace étudiant</p>
        <h1 className="font-display text-4xl mb-2">Connexion</h1>
        <p className="text-[var(--muted)] mb-8">
          Connectez-vous avec votre nom et votre matricule. Le matricule est traité comme un mot de passe.
          <span className="block mt-1 text-sm">Sign in with your name and student ID (used as password).</span>
        </p>
        <LoginForm nextPath={searchParams.next} />
      </div>
    </div>
  );
}
