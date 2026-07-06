import type { Metadata } from "next";
import "@/app/globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Encre Noire — Studio de tatouage",
  description:
    "Réservez votre créneau de tatouage en ligne. Déposez vos inspirations, choisissez votre date, réglez l'acompte.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="fr">
      <body className="min-h-screen bg-ink text-bone antialiased">
        <Header user={user ? { email: user.email ?? null } : null} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
