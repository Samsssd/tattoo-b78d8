import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Image as ImageIcon,
  Palette,
  FileText,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { TABLES, type BookingsRow } from "@/lib/supabase/tables";
import { Reveal } from "@/components/Reveal";
import { PaymentButton } from "@/components/payment-button";

interface PageProps {
  params: Promise<{ id: string }>;
}

const STATUS_PENDING = "En attente d'acompte";
const STATUS_CONFIRMED = "Confirmé";

function StatusBadge({ status }: { status: string }) {
  const isPending = status === STATUS_PENDING;
  const isConfirmed = status === STATUS_CONFIRMED;
  const Icon = isConfirmed ? CheckCircle2 : Clock;
  const color = isConfirmed
    ? "text-[var(--color-ember)]"
    : isPending
      ? "text-[var(--color-blood-glow)]"
      : "text-[var(--color-bone-dim)]";
  const bg = isConfirmed
    ? "bg-[rgba(201,149,111,0.08)]"
    : isPending
      ? "bg-[rgba(193,39,45,0.10)]"
      : "bg-[var(--color-ink-3)]";
  const border = isConfirmed
    ? "border-[rgba(201,149,111,0.25)]"
    : isPending
      ? "border-[rgba(193,39,45,0.25)]"
      : "border-[var(--color-line)]";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium uppercase tracking-[0.15em] ${color} ${bg} ${border}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function BookingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: booking } = await supabase
    .from(TABLES.bookings)
    .select("*")
    .eq("id", id)
    .maybeSingle<BookingsRow>();

  if (!booking) {
    notFound();
  }

  const isPending = booking.status === STATUS_PENDING;
  const projectTypeLabel =
    booking.project_type === "flash" ? "Flash" : "Personnalisé";

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-16 md:py-24">
      <Reveal>
        <Link
          href="/bookings"
          className="group inline-flex items-center gap-2 text-sm text-[var(--color-bone-dim)] transition-colors hover:text-[var(--color-bone)]"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Retour aux réservations
        </Link>
      </Reveal>

      <div className="mt-10 grid gap-12 md:grid-cols-[1fr_1.2fr]">
        {/* Image / inspiration */}
        <Reveal delay={0.05}>
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-ink-2)]">
            {booking.inspiration_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={booking.inspiration_image_url}
                alt="Image d'inspiration"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square flex-col items-center justify-center gap-3 text-[var(--color-bone-faint)]">
                <ImageIcon className="h-12 w-12" />
                <span className="text-xs uppercase tracking-[0.2em]">
                  Aucune image
                </span>
              </div>
            )}
          </div>
        </Reveal>

        {/* Details */}
        <Reveal delay={0.1}>
          <div className="flex h-full flex-col">
            <span className="section-label">Réservation #{booking.id.slice(0, 8)}</span>

            <h1 className="mt-3 font-display text-4xl leading-tight text-[var(--color-bone)] md:text-5xl">
              {projectTypeLabel}
            </h1>

            <div className="mt-6">
              <StatusBadge status={booking.status} />
            </div>

            <div className="mt-8 space-y-6">
              {/* Project type */}
              <div className="flex items-start gap-4 border-b border-[var(--color-line)] pb-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-ink-3)]">
                  <Palette className="h-5 w-5 text-[var(--color-ember)]" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-bone-faint)]">
                    Type de projet
                  </p>
                  <p className="mt-1 text-[var(--color-bone)]">
                    {projectTypeLabel}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="flex items-start gap-4 border-b border-[var(--color-line)] pb-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-ink-3)]">
                  <FileText className="h-5 w-5 text-[var(--color-ember)]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-bone-faint)]">
                    Description
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-[var(--color-bone)]">
                    {booking.description ?? "Aucune description fournie."}
                  </p>
                </div>
              </div>

              {/* Appointment date */}
              <div className="flex items-start gap-4 border-b border-[var(--color-line)] pb-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-ink-3)]">
                  <Calendar className="h-5 w-5 text-[var(--color-ember)]" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-bone-faint)]">
                    Date du rendez-vous
                  </p>
                  <p className="mt-1 capitalize text-[var(--color-bone)]">
                    {booking.appointment_date
                      ? formatDate(booking.appointment_date)
                      : "Date à définir"}
                  </p>
                </div>
              </div>

              {/* Payment */}
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-line)] bg-[var(--color-ink-3)]">
                  <CreditCard className="h-5 w-5 text-[var(--color-ember)]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-bone-faint)]">
                    Acompte
                  </p>
                  <p className="mt-1 text-[var(--color-bone)]">50,00&nbsp;€</p>

                  {isPending ? (
                    <div className="mt-4">
                      <PaymentButton bookingId={booking.id} />
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-[var(--color-bone-dim)]">
                      Acompte réglé. Votre séance est confirmée.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-auto pt-8">
              <p className="text-xs text-[var(--color-bone-faint)]">
                Créée le{" "}
                {booking.created_at
                  ? formatDate(booking.created_at)
                  : "date inconnue"}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
