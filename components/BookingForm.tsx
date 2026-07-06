"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, Calendar, Palette, CreditCard, Loader2, Check, AlertCircle } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { createBooking } from "@/app/actions/bookings";
import { createPresignedUpload } from "@/app/actions/storage";
import type { PresignedUpload } from "@/app/actions/storage";
import type { BookingInsert } from "@/lib/schemas/booking";

type ProjectType = "flash" | "custom";

const projectTypes: { value: ProjectType; label: string; desc: string }[] = [
  { value: "flash", label: "Flash", desc: "Dessin existant du catalogue" },
  { value: "custom", label: "Personnalisé", desc: "Création unique sur-mesure" },
];

export function BookingForm() {
  const router = useRouter();
  const [projectType, setProjectType] = useState<ProjectType>("flash");
  const [description, setDescription] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const result = await createPresignedUpload(file.name, file.type);
      if (result.error || !result.uploadUrl || !result.publicUrl) {
        setUploadError(result.error ?? "Échec de l'upload");
        setUploading(false);
        return;
      }

      const uploadResp = await fetch(result.uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      if (!uploadResp.ok) {
        setUploadError("Échec du transfert du fichier");
        setUploading(false);
        return;
      }

      setImageUrl(result.publicUrl);
      setFileName(file.name);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur inattendue";
      setUploadError(message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!description.trim()) {
      setError("Veuillez décrire votre projet.");
      return;
    }
    if (!appointmentDate) {
      setError("Veuillez choisir une date.");
      return;
    }

    const input: BookingInsert = {
      project_type: projectType,
      description: description.trim(),
      inspiration_image_url: imageUrl ?? "",
      appointment_date: appointmentDate,
      status: "pending_deposit",
      stripe_payment_intent_id: null,
    };

    startTransition(async () => {
      const result = await createBooking(input);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.data?.id) {
        router.push(`/bookings/${result.data.id}`);
      }
    });
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <Reveal>
      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Type de projet */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-4 h-4 text-[var(--color-ember)]" />
            <span className="section-label">Type de projet</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {projectTypes.map((pt: { value: ProjectType; label: string; desc: string }) => {
              const active = projectType === pt.value;
              return (
                <button
                  key={pt.value}
                  type="button"
                  onClick={() => setProjectType(pt.value)}
                  className={`text-left p-5 rounded-[var(--radius-md)] border transition-all duration-300 ${
                    active
                      ? "border-[var(--color-blood)] bg-[var(--color-ink-3)]"
                      : "border-[var(--color-line)] bg-[var(--color-ink-2)] hover:border-[var(--color-line-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display text-lg text-[var(--color-bone)]">{pt.label}</span>
                    {active && <Check className="w-4 h-4 text-[var(--color-blood-glow)]" />}
                  </div>
                  <p className="text-sm text-[var(--color-bone-dim)]">{pt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block section-label mb-3">
            Description du projet
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
            rows={5}
            placeholder="Emplacement, taille, style, détails… Plus vous en dites, mieux l&apos;artiste prépare votre séance."
            className="w-full px-4 py-3 bg-[var(--color-ink-2)] border border-[var(--color-line)] rounded-[var(--radius-md)] text-[var(--color-bone)] placeholder:text-[var(--color-bone-faint)] focus:outline-none focus:border-[var(--color-ember)] transition-colors duration-300 resize-none"
          />
        </div>

        {/* Upload image */}
        <div>
          <label className="block section-label mb-3">Image d&apos;inspiration</label>
          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`relative cursor-pointer border border-dashed rounded-[var(--radius-md)] p-8 transition-all duration-300 ${
              uploading
                ? "border-[var(--color-bone-faint)] opacity-60 cursor-wait"
                : "border-[var(--color-line-strong)] hover:border-[var(--color-ember)] bg-[var(--color-ink-2)]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              disabled={uploading}
            />
            <div className="flex flex-col items-center text-center gap-3">
              {imageUrl ? (
                <>
                  <div className="w-16 h-16 rounded-full bg-[var(--color-blood)] flex items-center justify-center">
                    <Check className="w-7 h-7 text-[var(--color-bone)]" />
                  </div>
                  <div>
                    <p className="text-[var(--color-bone)] font-medium">{fileName ?? "Image téléversée"}</p>
                    <p className="text-xs text-[var(--color-bone-dim)] mt-1">Cliquez pour remplacer</p>
                  </div>
                </>
              ) : uploading ? (
                <>
                  <Loader2 className="w-8 h-8 text-[var(--color-ember)] animate-spin" />
                  <p className="text-sm text-[var(--color-bone-dim)]">Téléversement en cours…</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full border border-[var(--color-line-strong)] flex items-center justify-center">
                    <Upload className="w-7 h-7 text-[var(--color-bone-dim)]" />
                  </div>
                  <div>
                    <p className="text-[var(--color-bone)] font-medium">Cliquez pour téléverser</p>
                    <p className="text-xs text-[var(--color-bone-faint)] mt-1">JPG, PNG — 10 Mo max</p>
                  </div>
                </>
              )}
            </div>
          </div>
          {uploadError && (
            <p className="mt-2 text-sm text-[var(--color-blood-glow)] flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              {uploadError}
            </p>
          )}
        </div>

        {/* Date */}
        <div>
          <label htmlFor="date" className="block section-label mb-3">
            Date souhaitée
          </label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-bone-faint)] pointer-events-none" />
            <input
              id="date"
              type="date"
              min={today}
              value={appointmentDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAppointmentDate(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-[var(--color-ink-2)] border border-[var(--color-line)] rounded-[var(--radius-md)] text-[var(--color-bone)] focus:outline-none focus:border-[var(--color-ember)] transition-colors duration-300 [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 p-4 rounded-[var(--radius-md)] border border-[var(--color-blood)] bg-[var(--color-ink-2)]">
            <AlertCircle className="w-4 h-4 text-[var(--color-blood-glow)] mt-0.5 flex-shrink-0" />
            <p className="text-sm text-[var(--color-bone)]">{error}</p>
          </div>
        )}

        {/* Submit */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-[var(--color-line)]">
          <div className="flex items-center gap-2 text-sm text-[var(--color-bone-dim)]">
            <CreditCard className="w-4 h-4 text-[var(--color-ember)]" />
            <span>Acompte de 50€ après création</span>
          </div>
          <button
            type="submit"
            disabled={isPending || uploading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Création…
              </>
            ) : (
              <>Créer la réservation</>
            )}
          </button>
        </div>
      </form>
    </Reveal>
  );
}
