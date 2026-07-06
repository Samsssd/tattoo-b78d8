import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AuthForm } from "@/components/auth-form";

export default async function AuthPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/bookings");
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-[var(--color-ink)]">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl grid-cols-1 lg:grid-cols-2">
        <section className="relative hidden flex-col justify-between border-r border-[var(--color-line)] p-12 lg:flex">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 30% 20%, var(--color-blood-glow) 0%, transparent 45%), radial-gradient(circle at 70% 80%, var(--color-ember) 0%, transparent 50%)",
            }}
          />
          <div className="relative z-10">
            <span className="section-label">Studio de tatouage</span>
            <h1 className="font-display mt-6 text-5xl leading-[1.05] text-[var(--color-bone)]">
              L&apos;encre qui vous
              <br />
              <span className="text-[var(--color-ember)]">appartient.</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[var(--color-bone-dim)]">
              Réservez votre créneau, déposez vos inspirations et réglez
              l&apos;acompte en ligne. Chaque trait est une intention.
            </p>
          </div>

          <div className="relative z-10 space-y-6">
            <blockquote className="border-l border-[var(--color-blood)] pl-6">
              <p className="font-display text-xl italic text-[var(--color-bone)]">
                &ldquo;Chaque trait est une intention. Chaque ombre, une
                mémoire.&rdquo;
              </p>
              <footer className="mt-3 text-xs uppercase tracking-[0.25em] text-[var(--color-bone-faint)]">
                — Le studio
              </footer>
            </blockquote>

            <div className="grid grid-cols-3 gap-4 border-t border-[var(--color-line)] pt-6">
              <div>
                <p className="font-display text-2xl text-[var(--color-ember)]">
                  50€
                </p>
                <p className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-[var(--color-bone-faint)]">
                  Acompte
                </p>
              </div>
              <div>
                <p className="font-display text-2xl text-[var(--color-ember)]">
                  03
                </p>
                <p className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-[var(--color-bone-faint)]">
                  Étapes
                </p>
              </div>
              <div>
                <p className="font-display text-2xl text-[var(--color-ember)]">
                  ∞
                </p>
                <p className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-[var(--color-bone-faint)]">
                  Possibles
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-16 sm:px-12">
          <div className="w-full max-w-md">
            <span className="section-label">Espace client</span>
            <h2 className="font-display mt-4 text-3xl text-[var(--color-bone)]">
              Connexion
            </h2>
            <p className="mt-2 text-sm text-[var(--color-bone-dim)]">
              Accédez à vos réservations ou créez votre compte pour réserver
              votre séance.
            </p>
            <div className="mt-10">
              <AuthForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
