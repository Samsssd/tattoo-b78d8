"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const navLinks: { href: string; label: string }[] = [
  { href: "/", label: "Accueil" },
  { href: "/bookings", label: "Réservations" },
  { href: "/bookings/new", label: "Réserver" },
];

export function Header({ user }: { user: { email: string | null } | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-lg tracking-wide text-bone"
        >
          ENCRE NOIRE
          <span className="h-1 w-1 rounded-full bg-blood-glow" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-xs uppercase tracking-widest transition-colors duration-300 ${
                isActive(link.href)
                  ? "text-blood-glow"
                  : "text-bone-dim hover:text-bone"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          {user ? (
            <>
              <span className="max-w-[180px] truncate text-xs text-bone-dim">
                {user.email ?? "Mon compte"}
              </span>
              <form action={signOut}>
                <button
                  type="submit"
                  className="text-xs uppercase tracking-widest text-bone-dim transition-colors duration-300 hover:text-bone"
                >
                  Déconnexion
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/auth"
              className="text-xs uppercase tracking-widest text-bone-dim transition-colors duration-300 hover:text-bone"
            >
              Connexion
            </Link>
          )}
        </div>

        <button
          className="text-bone md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu de navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line md:hidden">
          <nav className="flex flex-col gap-4 px-6 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMobile}
                className={`text-xs uppercase tracking-widest transition-colors ${
                  isActive(link.href)
                    ? "text-blood-glow"
                    : "text-bone-dim"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-line pt-4">
              {user ? (
                <div className="flex flex-col gap-3">
                  <span className="text-xs text-bone-dim">
                    {user.email ?? "Mon compte"}
                  </span>
                  <form action={signOut}>
                    <button
                      type="submit"
                      className="text-xs uppercase tracking-widest text-bone-dim"
                    >
                      Déconnexion
                    </button>
                  </form>
                </div>
              ) : (
                <Link
                  href="/auth"
                  onClick={closeMobile}
                  className="text-xs uppercase tracking-widest text-bone-dim"
                >
                  Connexion
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
