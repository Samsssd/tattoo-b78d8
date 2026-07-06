import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CreditCard,
  Image as ImageIcon,
  Plus,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { BookingDeleteButton } from "@/components/booking-delete-button";
import type { BookingsRow } from "@/lib/supabase/tables";

interface StatusConfig {
  label: string;
  className: string;
  dotClassName: string;
}

function getStatusConfig(status: string | null): StatusConfig {
  switch (status) {
    case "En attente d'acompte":
      return {
        label: "En attente d'acompte",
        className:
          "text-[var(--color-ember)] border-[rgba(201,149,111,0.30)]",
        dotClassName: "bg-[var(--color-ember)]",
      };
    case "Confirmé":
      return {
        label: "Confirmé",
        className:
          "text-[var(--color-bone)] border-[var(--color-line-strong)]",
        dotClassName: "bg-[var(--color-bone)]",
      };
    case "Terminé":
      return {
        label: "Terminé",
        className:
          "text-[var(--color-bone-dim)] border-[var(--color-line)]",
        dotClassName: "bg-[var(--color-bone-dim)]",
      };
    case "Annulé":
      return {
        label: "Annulé",
        className:
          "text-[var(--color-blood-glow)] border-[rgba(193,39,45,0.35)]",
        dotClassName: "bg-[var(--color-blood-glow)]",
      };
    default:
      return {
        label: status ?? "Inconnu",
        className:
          "text-[var(--color-bone-faint)] border-[var(--color-line)]",
        dotClassName: "bg-[var(--color-bone-faint)]",
      };
  }
}

function getProjectTypeLabel(pt: string | null): string {
  switch (pt) {
    case "Flash":
      return "Flash";
    case "Perso":
      return "Personnalisé";
    default:
      return pt ?? "Non spécifié";
  }
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "Date à définir";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

const emptyDesc =
  "Vous n'avez pas encore de réservation. Créez votre première demande pour réserver un créneau de tatouage.";
const emptyCta = "Créer une réservation";
const detailLabel = "Voir le détail";
const newLabel = "Nouvelle réservation";
const noDescription = "Aucune description fournie";
const acompteLabel = "Acompte de 50€ requis";

export function BookingList({ bookings }: { bookings: BookingsRow[] }) {
  if (bookings.length === 0) {
    return (
      <Reveal>
        <div className="flex flex-col items-center justify-center gap-6 rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-ink-2)] px-8 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--color-line-strong)]">
            <Calendar className="h-7 w-7 text-[var(--color-bone-faint)]" />
          </div>
          <div className="space-y-3">
            <p className="section-label">Vos réservations</p>
            <h2 className="font-display text-3xl text-[var(--color-bone)] sm:text-4xl">
              Aucune réservation pour le moment
            </h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--color-bone-dim)]">
              {emptyDesc}
            </p>
          </div>
          <Link href="/bookings/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            {emptyCta}
          </Link>
        </div>
      </Reveal>
    );
  }

  const countLabel = bookings.length > 1 ? "réservations" : "réservation";

  return (
    <div className="space-y-8">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="section-label">Vos réservations</p>
            <h2 className="font-display text-2xl text-[var(--color-bone)] sm:text-3xl">
              {bookings.length} {countLabel}
            </h2>
          </div>
          <Link href="/bookings/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            {newLabel}
          </Link>
        </div>
      </Reveal>

      <div className="space-y-4">
        {bookings.map((booking: BookingsRow, index: number) => {
          const status = getStatusConfig(booking.status);
          const projectType = getProjectTypeLabel(booking.project_type);
          const dateLabel = formatDate(booking.appointment_date);
          const needsDeposit = booking.status === "En attente d'acompte";

          return (
            <Reveal key={booking.id} delay={index * 0.07}>
              <div className="group relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-ink-2)] transition-colors duration-500 hover:border-[var(--color-line-strong)]">
                <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:gap-6 sm:p-8">
                  {/* Thumbnail */}
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-ink-3)] sm:h-24 sm:w-24">
                    {booking.inspiration_image_url ? (
                      <img
                        src={booking.inspiration_image_url}
                        alt="Image d'inspiration"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-[var(--color-bone-faint)]" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-wider text-[var(--color-bone)]">
                        {projectType}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-wider ${status.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${status.dotClassName}`}
                        />
                        {status.label}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-sm leading-relaxed text-[var(--color-bone-dim)]">
                      {booking.description ?? noDescription}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                      <span className="inline-flex items-center gap-2 text-xs text-[var(--color-bone-dim)]">
                        <Calendar className="h-3.5 w-3.5" />
                        {dateLabel}
                      </span>
                      {needsDeposit && (
                        <span className="inline-flex items-center gap-2 text-xs text-[var(--color-ember)]">
                          <CreditCard className="h-3.5 w-3.5" />
                          {acompteLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    <Link
                      href={`/bookings/${booking.id}`}
                      className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] px-3.5 py-2 text-[0.7rem] font-medium uppercase tracking-wider text-[var(--color-bone)] transition-colors duration-300 hover:border-[var(--color-ember)] hover:text-[var(--color-ember)]"
                    >
                      {detailLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <BookingDeleteButton id={booking.id} />
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
