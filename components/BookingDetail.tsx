import { type ComponentType } from "react";
import {
  Calendar,
  CreditCard,
  Image as ImageIcon,
  Palette,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { BookingsRow } from "@/lib/supabase/tables";
import { PaymentButton } from "@/components/payment-button";

interface BookingDetailProps {
  booking: BookingsRow;
}

interface StatusConfig {
  label: string;
  tone: "pending" | "confirmed" | "done" | "cancelled";
}

const STATUS_MAP: Record<string, StatusConfig> = {
  pending_deposit: { label: "En attente d&apos;acompte", tone: "pending" },
  confirmed: { label: "Confirmée", tone: "confirmed" },
  completed: { label: "Terminée", tone: "done" },
  cancelled: { label: "Annulée", tone: "cancelled" },
};

const TONE_CLASSES: Record<StatusConfig["tone"], string> = {
  pending: "text-[var(--color-ember)] border-[var(--color-ember)]",
  confirmed: "text-[var(--color-bone)] border-[var(--color-line-strong)]",
  done: "text-[var(--color-bone-dim)] border-[var(--color-line)]",
  cancelled: "text-[var(--color-blood-glow)] border-[var(--color-blood)]",
};

const PROJECT_TYPE_LABEL: Record<string, string> = {
  flash: "Flash existant",
  custom: "Dessin personnalisé",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function MetaRow({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-4 border-b border-[var(--color-line)] py-5">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-ink-3)] text-[var(--color-ember)]">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="section-label mb-1">{label}</p>
        <p className="font-display text-lg text-[var(--color-bone)]">{value}</p>
      </div>
    </div>
  );
}

export function BookingDetail({ booking }: BookingDetailProps) {
  const statusKey = booking.status ?? "";
  const status = STATUS_MAP[statusKey] ?? {
    label: statusKey || "Inconnu",
    tone: "done" as const,
  };
  const projectTypeLabel =
    PROJECT_TYPE_LABEL[booking.project_type ?? ""] ??
    booking.project_type ??
    "Non précisé";
  const imageUrl = booking.inspiration_image_url ?? null;
  const showPayment = statusKey === "pending_deposit";

  return (
    <article className="mx-auto w-full max-w-4xl">
      <header className="mb-10 flex flex-col gap-6 border-b border-[var(--color-line)] pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="section-label">Réservation #{booking.id.slice(0, 8)}</span>
          <span
            className={`inline-flex items-center rounded-[var(--radius-sm)] border px-3 py-1 text-xs font-medium uppercase tracking-[0.15em] ${TONE_CLASSES[status.tone]}`}
          >
            {status.label}
          </span>
        </div>
        <h1 className="font-display text-4xl leading-tight text-[var(--color-bone)] sm:text-5xl">
          Votre projet de tatouage
        </h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <section>
          <span className="section-label block mb-4">Inspiration</span>
          {imageUrl ? (
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-line-strong)] bg-[var(--color-ink-2)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Image d'inspiration pour le tatouage"
                className="h-full max-h-[28rem] w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border border-dashed border-[var(--color-line-strong)] bg-[var(--color-ink-2)] text-[var(--color-bone-faint)]">
              <ImageIcon className="h-8 w-8" />
              <p className="text-sm">Aucune image d&apos;inspiration déposée</p>
            </div>
          )}
        </section>

        <section>
          <span className="section-label block mb-2">Détails</span>
          <MetaRow icon={Palette} label="Type de projet" value={projectTypeLabel} />
          <MetaRow
            icon={Calendar}
            label="Date de séance"
            value={
              booking.appointment_date
                ? formatDate(booking.appointment_date)
                : "Date à définir"
            }
          />
          <MetaRow
            icon={Sparkles}
            label="Description"
            value={booking.description ?? "Aucune description fournie"}
          />
          <MetaRow
            icon={CreditCard
            }
            label="Acompte"
            value={
              booking.stripe_payment_intent_id
                ? "Acompte réglé (50€)"
                : "Acompte non réglé"
            }
          />
        </section>
      </div>

      {showPayment && (
        <section className="mt-12 rounded-[var(--radius-lg)] border border-[var(--color-line-strong)] bg-[var(--color-ink-2)] p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-blood)] text-[var(--color-bone)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="section-label mb-1">Dernière étape</p>
                <h2 className="font-display text-2xl text-[var(--color-bone)]">
                  Réglez l&apos;acompte de 50€
                </h2>
                <p className="mt-2 max-w-md text-sm text-[var(--color-bone-dim)]">
                  Paiement simulé via Stripe en mode test. Aucune carte n&apos;est réellement débitée. Votre réservation sera confirmée instantanément.
                </p>
              </div>
            </div>
            <PaymentButton bookingId={booking.id} />
          </div>
        </section>
      )}
    </article>
  );
}
