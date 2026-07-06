import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TABLES, type BookingsRow } from "@/lib/supabase/tables";
import { BookingList } from "@/components/BookingList";
import { Reveal } from "@/components/Reveal";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "Mes réservations — Encre Noire",
  description: "Suivez le statut de vos réservations de tatouage.",
};

export default async function BookingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const { data } = await supabase
    .from(TABLES.bookings)
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const bookings: BookingsRow[] = data ?? [];

  return (
    <main className="mx-auto max-w-6xl px-6 py-20">
      <Reveal>
        <p className="section-label">Espace client</p>
        <h1 className="mt-4 font-display text-4xl text-bone md:text-5xl">
          Mes réservations
        </h1>
        <p className="mt-4 max-w-xl text-sm text-bone-dim">
          Retrouvez l&apos;ensemble de vos demandes de tatouage, leur statut et
          vos références visuelles déposées.
        </p>
      </Reveal>

      <div className="mt-12">
        {bookings.length === 0 ? (
          <div className="flex flex-col items-start gap-6 border border-line bg-ink-2 p-10 rounded-lg">
            <p className="font-display text-2xl text-bone">
              Aucune réservation pour le moment.
            </p>
            <p className="max-w-md text-sm text-bone-dim">
              Commencez votre projet de tatouage : choisissez un flash ou
              décrivez un dessin sur-mesure, déposez vos inspirations et
              réservez votre créneau.
            </p>
            <Link href="/bookings/new" className="btn-primary">
              Réserver ma séance
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <BookingList bookings={bookings} />
        )}
      </div>
    </main>
  );
}
