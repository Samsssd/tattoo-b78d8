"use client";

import {
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { createBooking } from "@/app/actions/bookings";
import { createPresignedUpload } from "@/app/actions/storage";
import type { BookingInsert } from "@/lib/schemas/booking";
import { ArrowRight, Check, Loader2, Upload, X } from "lucide-react";

type ProjectType = "Flash" | "Perso";

interface ProjectTypeOption {
  value: ProjectType;
  label: string;
  desc: string;
}

const projectTypes: ProjectTypeOption[] = [
  { value: "Flash", label: "Flash", desc: "Design existant du studio" },
  { value: "Perso", label: "Personnalisé", desc: "Dessin unique sur-mesure" },
];

const labelProjectType = "Type de projet";
const labelDescription = "Description";
const labelImage = "Image d'inspiration";
const labelImageHint = "Optionnel";
const labelDate = "Date souhaitée";

const descPlaceholder =
  "Emplacement, taille approximative, style, références visuelles, couleurs souhaitées…";

const dropzoneText = "Cliquez pour sélectionner une image";
const dropzoneHint = "PNG, JPG ou WEBP — 10 Mo max";
const uploadingText = "Téléversement en cours…";
const uploadedText = "Image téléversée";
const changeText = "Changer";
const fileTooLarge = "Le fichier dépasse 10 Mo.";

const submitText = "Créer la réservation";
const submittingText = "Création en cours…";
const descRequired = "Veuillez décrire votre projet.";
const dateRequired = "Veuillez sélectionner une date.";
const genericError = "La création a échoué. Réessayez.";
const uploadFailed = "Échec du téléversement. Réessayez.";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const inputClass =
  "w-full rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-ink-3)] px-4 py-3 text-sm text-[var(--color-bone)] placeholder:text-[var(--color-bone-faint)] focus:border-[var(--color-ember)] focus:outline-none transition-colors duration-300";

export function BookingForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [projectType, setProjectType] = useState<ProjectType>("Flash");
  const [description, setDescription] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const today = new Date().toISOString().split("T")[0];

  function resetImage() {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
    setImageUrl(null);
    setUploadError(null);
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setUploadError(fileTooLarge);
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setImageUrl(null);
    setUploadError(null);
    setUploading(true);

    try {
      const result = await createPresignedUpload(file.name, file.type);

      if (result.error || !result.uploadUrl || !result.publicUrl) {
        setUploadError(result.error ?? uploadFailed);
        setUploading(false);
        return;
      }

      const uploadResp = await fetch(result.uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      if (!uploadResp.ok) {
        setUploadError(uploadFailed);
        setUploading(false);
        return;
      }

      setImageUrl(result.publicUrl);
    } catch {
      setUploadError(uploadFailed);
    } finally {
      setUploading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!description.trim()) {
      setError(descRequired);
      return;
    }
    if (!appointmentDate) {
      setError(dateRequired);
      return;
    }

    startTransition(async () => {
      const input: BookingInsert = {
        project_type: projectType,
        description: description.trim(),
        inspiration_image_url: imageUrl ?? "",
        appointment_date: appointmentDate,
        status: "En attente d'acompte",
        stripe_payment_intent_id: null,
      };

      const result = await createBooking(input);

      if (result.error) {
        setError(result.error);
        return;
      }

      const bookingId = result.data?.id;
      if (!bookingId) {
        setError(genericError);
        return;
      }

      router.push(`/bookings/${bookingId}`);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-ink-2)] p-6 md:p-10"
    >
      <div className="space-y-8">
        {/* Project type */}
        <div>
          <span className="section-label">{labelProjectType}</span>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {projectTypes.map(
              (pt: ProjectTypeOption, i: number) => {
                const active = projectType === pt.value;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setProjectType(pt.value)}
                    className={`flex items-start gap-3 rounded-[var(--radius-md)] border p-4 text-left transition-all duration-300 ${
                      active
                        ? "border-[var(--color-blood)] bg-[var(--color-ink-3)]"
                        : "border-[var(--color-line)] bg-[var(--color-ink-3)] hover:border-[var(--color-line-strong)]"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                        active
                          ? "border-[var(--color-blood-glow)] bg-[var(--color-blood-glow)]"
                          : "border-[var(--color-bone-faint)]"
                      }`}
                    >
                      {active && (
                        <div className="h-1.5 w-1.5 rounded-full bg-[var(--color-bone)]" />
                      )}
                    </div>
                    <div>
                      <span className="block text-sm font-semibold text-[var(--color-bone)]">
                        {pt.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--color-bone-dim)]">
                        {pt.desc}
                      </span>
                    </div>
                  </button>
                );
              },
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="section-label">
            {labelDescription}
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
              setDescription(e.target.value)
            }
            placeholder={descPlaceholder}
            rows={4}
            className={`${inputClass} mt-4 resize-none`}
          />
        </div>

        {/* Image upload */}
        <div>
          <div className="flex items-baseline gap-2">
            <span className="section-label">{labelImage}</span>
            <span className="text-[0.65rem] tracking-wider text-[var(--color-bone-faint)] uppercase">
              {labelImageHint}
            </span>
          </div>
          <div className="mt-4">
            {imagePreview ? (
              <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-ink-3)]">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="Aperçu"
                    className="h-48 w-full object-cover"
                  />
                  {uploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-ink)]/60">
                      <Loader2 className="h-5 w-5 animate-spin text-[var(--color-bone)]" />
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-2">
                    {uploadError ? (
                      <X className="h-4 w-4 text-[var(--color-blood-glow)]" />
                    ) : imageUrl ? (
                      <Check className="h-4 w-4 text-[var(--color-ember)]" />
                    ) : (
                      <Loader2 className="h-4 w-4 animate-spin text-[var(--color-bone-dim)]" />
                    )}
                    <span className="text-xs text-[var(--color-bone-dim)]">
                      {uploadError ?? (uploading ? uploadingText : uploadedText)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={resetImage}
                    className="text-xs font-medium text-[var(--color-ember)] transition-colors hover:text-[var(--color-bone)]"
                  >
                    {changeText}
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-line-strong)] bg-[var(--color-ink-3)] px-6 py-10 transition-colors duration-300 hover:border-[var(--color-ember)] hover:bg-[var(--color-ink-2)]">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label={dropzoneText}
                />
                <Upload className="h-5 w-5 text-[var(--color-bone-faint)]" />
                <span className="text-sm text-[var(--color-bone-dim)]">
                  {dropzoneText}
                </span>
                <span className="text-xs text-[var(--color-bone-faint)]">
                  {dropzoneHint}
                </span>
                {uploadError && (
                  <span className="mt-1 text-xs text-[var(--color-blood-glow)]">
                    {uploadError}
                  </span>
                )}
              </label>
            )}
          </div>
        </div>

        {/* Date */}
        <div>
          <label htmlFor="appointment-date" className="section-label">
            {labelDate}
          </label>
          <input
            id="appointment-date"
            type="date"
            value={appointmentDate}
            min={today}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setAppointmentDate(e.target.value)
            }
            className={`${inputClass} mt-4 [color-scheme:dark]`}
          />
        </div>

        {/* Error */}
        {error && (
          <p className="rounded-[var(--radius-sm)] border border-[var(--color-blood)] bg-[var(--color-blood)]/10 px-4 py-3 text-xs text-[var(--color-blood-glow)]">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={pending || uploading}
          className="btn-primary w-full justify-center disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {submittingText}
            </>
          ) : (
            <>
              {submitText}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
