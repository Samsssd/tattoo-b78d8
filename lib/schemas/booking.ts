import { z } from "zod";

export const bookingInsertSchema = z.object({
  project_type: z.string().min(1, "Le type de projet est requis"),
  description: z.string().nullable().optional(),
  inspiration_image_url: z.string().min(1, "L'image d'inspiration est requise"),
  appointment_date: z.string().min(1, "La date du rendez-vous est requise"),
  status: z.string().min(1, "Le statut est requis"),
  stripe_payment_intent_id: z.string().nullable().optional(),
});

export const bookingUpdateSchema = z.object({
  project_type: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  inspiration_image_url: z.string().min(1).optional(),
  appointment_date: z.string().min(1).optional(),
  status: z.string().min(1).optional(),
  stripe_payment_intent_id: z.string().nullable().optional(),
});

export type BookingInsert = z.infer<typeof bookingInsertSchema>;
export type BookingUpdate = z.infer<typeof bookingUpdateSchema>;
