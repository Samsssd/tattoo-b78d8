import Link from "next/link";

const footerLinks: { href: string; label: string }[] = [
  { href: "/", label: "Accueil" },
  { href: "/bookings", label: "Réservations" },
  { href: "/bookings/new", label: "Réserver" },
  { href: "/auth", label: "Connexion" },
];

export function Footer() {
  const year = new Date().getFullYear();
  const copyright = `© ${year} Encre Noire. Tous droits réservés.`;

  return (
    <footer className="border-t border-line px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2 font-display text-lg text-bone"
            >
              ENCRE NOIRE
              <span className="h-1 w-1 rounded-full bg-blood-glow" />
            </Link>
            <p className="mt-2 text-xs text-bone-faint">
              Studio de tatouage — Réservation en ligne
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs uppercase tracking-widest text-bone-dim transition-colors duration-300 hover:text-bone"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-8 border-t border-line pt-6 text-center text-xs text-bone-faint">
          {copyright}
        </div>
      </div>
    </footer>
  );
}
