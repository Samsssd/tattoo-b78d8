"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AtSign, KeyRound, Loader2, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>(undefined);

  const isSignUp = mode === "signup";

  async function onSubmit(formData: FormData) {
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const fullName = String(formData.get("full_name") ?? "");
    const supabase = createClient();

    startTransition(async () => {
      setError(undefined);
      try {
        if (isSignUp) {
          const { error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } },
          });
          if (signUpError) {
            setError(signUpError.message);
            return;
          }
        } else {
          const { error: signInError } =
            await supabase.auth.signInWithPassword({ email, password });
          if (signInError) {
            setError(signInError.message);
            return;
          }
        }
        router.push("/");
        router.refresh();
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Une erreur est survenue");
      }
    });
  }

  return (
    <div className="w-full">
      <div className="mb-8 grid grid-cols-2 gap-1 rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-ink-2)] p-1">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`rounded-[var(--radius-sm)] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-all duration-300 ${
            !isSignUp
              ? "bg-[var(--color-blood)] text-[var(--color-bone)]"
              : "text-[var(--color-bone-dim)] hover:text-[var(--color-bone)]"
          }`}
        >
          Connexion
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`rounded-[var(--radius-sm)] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-all duration-300 ${
            isSignUp
              ? "bg-[var(--color-blood)] text-[var(--color-bone)]"
              : "text-[var(--color-bone-dim)] hover:text-[var(--color-bone)]"
          }`}
        >
          Inscription
        </button>
      </div>

      <form
        key={mode}
        action={onSubmit}
        className="space-y-5"
      >
        {isSignUp && (
          <div>
            <label
              htmlFor="full_name"
              className="mb-2 block text-[0.7rem] uppercase tracking-[0.2em] text-[var(--color-bone-dim)]"
            >
              Nom complet
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-bone-faint)]" />
              <input
                id="full_name"
                name="full_name"
                type="text"
                autoComplete="name"
                placeholder="Jean Dupont"
                className="w-full rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-ink-2)] py-3 pl-10 pr-4 text-sm text-[var(--color-bone)] placeholder:text-[var(--color-bone-faint)] transition-colors focus:border-[var(--color-ember)] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-[0.7rem] uppercase tracking-[0.2em] text-[var(--color-bone-dim)]"
          >
            E-mail
          </label>
          <div className="relative">
            <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-bone-faint)]" />
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="vous@exemple.com"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-ink-2)] py-3 pl-10 pr-4 text-sm text-[var(--color-bone)] placeholder:text-[var(--color-bone-faint)] transition-colors focus:border-[var(--color-ember)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-[0.7rem] uppercase tracking-[0.2em] text-[var(--color-bone-dim)]"
          >
            Mot de passe
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-bone-faint)]" />
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              placeholder="••••••••"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-ink-2)] py-3 pl-10 pr-4 text-sm text-[var(--color-bone)] placeholder:text-[var(--color-bone-faint)] transition-colors focus:border-[var(--color-ember)] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-[var(--radius-sm)] border border-[var(--color-blood)] bg-[rgba(155,34,38,0.12)] px-4 py-3 text-xs text-[var(--color-bone)]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Traitement…
            </>
          ) : isSignUp ? (
            "Créer mon compte"
          ) : (
            "Se connecter"
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[var(--color-bone-faint)]">
        {isSignUp
          ? "Déjà un compte ? "
          : "Pas encore de compte ? "}
        <button
          type="button"
          onClick={() => setMode(isSignUp ? "signin" : "signup")}
          className="font-semibold text-[var(--color-ember)] underline-offset-4 transition-colors hover:underline"
        >
          {isSignUp ? "Connectez-vous" : "Inscrivez-vous"}
        </button>
      </p>
    </div>
  );
}
