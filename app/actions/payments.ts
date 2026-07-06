"use server";

import { revalidatePath } from "next/cache";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import { TABLES, type BookingsRow } from "@/lib/supabase/tables";

const DEPOSIT_AMOUNT = 5000; // 50€ in cents

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY n'est pas configuré.");
  }
  return new Stripe(key);
}

export async function createPaymentIntent(
  bookingId: string
): Promise<{ data: { clientSecret: string } | null; error: string | null }> {
  try {
    const stripe = getStripe();
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { data: null, error: "Vous devez être connecté." };
    }

    const { data: booking, error: bookingError } = await supabase
      .from(TABLES.bookings)
      .select("*")
      .eq("id", bookingId)
      .eq("user_id", user.id)
      .single<BookingsRow>();

    if (bookingError || !booking) {
      return { data: null, error: "Réservation introuvable." };
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: DEPOSIT_AMOUNT,
      currency: "eur",
      metadata: {
        booking_id: bookingId,
        user_id: user.id,
      },
      automatic_payment_methods: { enabled: true },
    });

    if (!paymentIntent.client_secret) {
      return { data: null, error: "Impossible de créer le paiement." };
    }

    const { error: updateError } = await supabase
      .from(TABLES.bookings)
      .update({ stripe_payment_intent_id: paymentIntent.id })
      .eq("id", bookingId);

    if (updateError) {
      return {
        data: null,
        error: "Erreur lors de la mise à jour de la réservation.",
      };
    }

    revalidatePath("/bookings");
    revalidatePath(`/bookings/${bookingId}`);

    return {
      data: { clientSecret: paymentIntent.client_secret },
      error: null,
    };
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Une erreur est survenue.";
    return { data: null, error: message };
  }
}

export async function confirmPayment(
  bookingId: string
): Promise<{
  data: { id: string; status: string } | null;
  error: string | null;
}> {
  try {
    const stripe = getStripe();
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { data: null, error: "Vous devez être connecté." };
    }

    const { data: booking, error: bookingError } = await supabase
      .from(TABLES.bookings)
      .select("*")
      .eq("id", bookingId)
      .eq("user_id", user.id)
      .single<BookingsRow>();

    if (bookingError || !booking) {
      return { data: null, error: "Réservation introuvable." };
    }

    if (!booking.stripe_payment_intent_id) {
      return {
        data: null,
        error: "Aucun paiement associé à cette réservation.",
      };
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(
      booking.stripe_payment_intent_id
    );

    if (paymentIntent.status !== "succeeded") {
      return { data: null, error: "Le paiement n'a pas abouti." };
    }

    const { data: updated, error: updateError } = await supabase
      .from(TABLES.bookings)
      .update({ status: "Confirmé" })
      .eq("id", bookingId)
      .select()
      .single<BookingsRow>();

    if (updateError || !updated) {
      return { data: null, error: "Erreur lors de la confirmation." };
    }

    revalidatePath("/bookings");
    revalidatePath(`/bookings/${bookingId}`);

    return { data: { id: updated.id, status: updated.status }, error: null };
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Une erreur est survenue.";
    return { data: null, error: message };
  }
}
