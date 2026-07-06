"use client";

import { useState, useTransition } from "react";
import { CreditCard, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { confirmPayment } from "@/app/actions/payments";

type PaymentState = "idle" | "processing" | "success" | "error";

export function PaymentButton({ bookingId }: { bookingId: string }) {
  const [state, setState] = useState<PaymentState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    if (state === "processing" || isPending) return;
    setState("processing");
    setMessage(null);

    startTransition(async () => {
      try {
        const result = await confirmPayment(bookingId);
        if (result && typeof result === "object" && "error" in result && result.error) {
          setState("error");
          setMessage(result.error);
        } else {
          setState("success");
          setMessage("Paiement confirmé. Votre réservation est validée.");
        }
      } catch (err: unknown) {
        setState("error");
        const msg =
          err instanceof Error
            ? err.message
            : "Une erreur inattendue est survenue lors du paiement.";
        setMessage(msg);
      }
    });
  };

  const isProcessing = state === "processing" || isPending;
  const isSuccess = state === "success";
  const isError = state === "error";

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={isProcessing || isSuccess}
        aria-disabled={isProcessing || isSuccess}
        className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Traitement du paiement…
          </>
        ) : isSuccess ? (
          <>
            <CheckCircle2 className="h-4 w-4" />
            Acompte réglé
          </>
        ) : (
          <>
            <CreditCard className="h-4 w-4" />
            Simuler le paiement de 50€
          </>
        )}
      </button>

      {isError && message && (
        <p
          className="flex items-start gap-2 text-sm"
          style={{ color: "var(--color-blood-glow)" }}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message}</span>
        </p>
      )}

      {isSuccess && message && (
        <p
          className="flex items-start gap-2 text-sm"
          style={{ color: "var(--color-ember)" }}
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message}</span>
        </p>
      )}

      {!isProcessing && !isSuccess && !isError && (
        <p
          className="text-xs"
          style={{ color: "var(--color-bone-faint)" }}
        >
          Paiement de test via Stripe. Aucune carte n&apos;est réellement débitée.
        </p>
      )}
    </div>
  );
}
