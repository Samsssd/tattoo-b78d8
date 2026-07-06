"use server";

import { revalidatePath } from "next/cache";
import { createClient } from"@/lib/supabase/server";
import { TABLES, type BookingsRow } from "@/lib/supabase/tables";
import {
  bookingInsertSchema,
  bookingUpdateSchema,
  type BookingInsert,
  type BookingUpdate,
} from "@/lib/schemas/booking";

type CreateResult =
  | { data: BookingsRow; error: null }
  | { data: null; error: string };

type UpdateResult =
  | { data: BookingsRow; error: null }
  | { data: null; error: string };

type DeleteResult =
  | { data: { id: string }; error: null }
  | { data: null; error: string };

export async function createBooking(
  input: BookingInsert
): Promise<CreateResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { data: null, error: "Vous devez être connecté pour réserver." };
  }

  const parsed = bookingInsertSchema.safeParse({
    ...input,
    user_id: user.id,
  });
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((i: { message: string }) => i.message)
      .join(" ");
    return { data: null, error: message };
  }

  const payload = {
    project_type: parsed.data.project_type,
    description: parsed.data.description ?? null,
    inspiration_image_url: parsed.data.inspiration_image_url,
    appointment_date: parsed.data.appointment_date,
    status: parsed.data.status,
    stripe_payment_intent_id: parsed.data.stripe_payment_intent_id ?? null,
    user_id: user.id,
  };

  const { data, error } = await supabase
    .from(TABLES.bookings)
    .insert(payload)
    .select()
    .single<BookingsRow>();

  if (error || !data) {
    return {
      data: null,
      error: error?.message ?? "La création de la réservation a échoué.",
    };
  }

  revalidatePath("/");
  revalidatePath("/bookings");
  return { data, error: null };
}

export async function updateBooking(
  id: string,
  input: BookingUpdate
): Promise<UpdateResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { data: null, error: "Vous devez être connecté pour modifier." };
  }

  const parsed = bookingUpdateSchema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((i: { message: string }) => i.message)
      .join(" ");
    return { data: null, error: message };
  }

  const { data, error } = await supabase
    .from(TABLES.bookings)
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single<BookingsRow>();

  if (error || !data) {
    return {
      data: null,
      error: error?.message ?? "La mise à jour de la réservation a échoué.",
    };
  }

  revalidatePath("/");
  revalidatePath("/bookings");
  revalidatePath(`/bookings/${id}`);
  return { data, error: null };
}

export async function deleteBooking(id: string): Promise<DeleteResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { data: null, error: "Vous devez être connecté pour supprimer." };
  }

  const { error } = await supabase
    .from(TABLES.bookings)
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return {
      data: null,
      error: error.message ?? "La suppression de la réservation a échoué.",
    };
  }

  revalidatePath("/");
  revalidatePath("/bookings");
  revalidatePath(`/bookings/${id}`);
  return { data: { id }, error: null };
}
