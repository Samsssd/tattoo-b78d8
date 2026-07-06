import { redirect } from "next/navigation";
import { type ComponentType } from "react";
import { createClient } from "@/lib/supabase/server";
import { BookingForm } from "@/components/booking-form";
import { Reveal } from "@/components/Reveal";
import { Calendar, CreditCard, ShieldCheck } from "lucide-react";

const pageLabel = "Nouvelle réservation";
const pageTitle = "Décrivez votre projet.";
const pageSub =
  "Choisissez votre type de tatouage, déposez vos inspirations et sélectionnez une date. L'acompte de 50€ sera demandé à l'étape suivante.";

interface AsideItem {
  icon: ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

const asideItems: AsideItem[] = [
  {
    icon: CreditCard,
    title: "Acompte de 50€",
    desc: "Après la création, vous règlerez l'acompte via Stripe en mode test.",
  },
  {
    icon: ShieldCheck,
    title: "Paiement sécurisé",
    desc: "Stripe en mode test — aucune carte n'est réellement débitée.",
  },
  {
    icon: Calendar,
    title: "Suivi en temps réel",
    desc: "Suivez le statut de votre réservation jusqu'à la séance en studio.",
  },
];

export default async function NewBookingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-5xl px-6 py-20 md:py-28">
        <Reveal>
          <p className="section-label">{pageLabel}</p>
        </Reveal>
        <Reveal delay={0.06}>
          <h1 className="font-display mt-5 text-4xl leading-tight md:text-5xl text-[var(--color-bone)]">
            {pageTitle}
          </h1>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--color-bone-dim)]">
            {pageSub}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_300px]">
          <Reveal delay={0.18}>
            <BookingForm />
          </Reveal>
          <Reveal delay={0.24}>
            <aside className="space-y-4">
              {asideItems.map((item: AsideItem, i: number) => {
                const Icon = item.icon;
                return (
                  <div
                    key={i}
                    className="rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-ink-2)] p-5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink-3)] text-[var(--color-ember)]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--color-bone)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--color-bone-dim)]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </aside>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
