"use client";
import { useActionState, useEffect, useRef } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { confirmPayment } from "@/app/actions/payments";

interface PaymentButtonProps {
  bookingId: string;
}

type State = { error: string | null; success: boolean };

async function action(_prev: State, formData: FormData): Promise<State> {
  const bookingId = formData.get("bookingId");
  if (typeof bookingId !== "string" || !bookingId) {
    return { error: "Identifiant de réservation manquant.", success: false };
  }
  const res = await confirmPayment(bookingId);
  if (res.error) {
    return { error: res.error, success: false };
  }
  return { error: null, success: true };
}

export function PaymentButton({ bookingId }: PaymentButtonProps) {
  const initialState: State = { error: null, success: false };
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form ref={formRef} action={formAction}>
      <input type="hidden" name="bookingId" value={bookingId} />
      <button
        type="submit"
        disabled={pending}
        className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Traitement…
          </>
        ) : (
          <>
            <CreditCard className="h-4 w-4" />
            Simuler le paiement de 50€
          </>
        )}
      </button>
      {state.error ? (
        <p className="mt-3 text-sm text-[var(--color-blood-glow)]" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="mt-3 text-sm text-[var(--color-ember)]">
          Paiement confirmé. Votre réservation est validée.
        </p>
      ) : null}
    </form>
  );
}
