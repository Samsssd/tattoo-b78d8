"use server";

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createClient } from "@/lib/supabase/server";

export type PresignedUpload = {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  error: null;
};

export type PresignedUploadError = {
  uploadUrl: null;
  publicUrl: null;
  key: null;
  error: string;
};

export async function createPresignedUpload(
  fileName: string,
  contentType: string,
): Promise<PresignedUpload | PresignedUploadError> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        uploadUrl: null,
        publicUrl: null,
        key: null,
        error: "Vous devez être connecté pour téléverser une image.",
      };
    }

    const region = process.env.S3_REGION || process.env.AWS_REGION || "eu-west-3";
    const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET || "";
    const endpoint = process.env.S3_ENDPOINT || process.env.AWS_S3_ENDPOINT;
    const accessKeyId = process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID || "";
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY || "";
    const publicBase = process.env.S3_PUBLIC_URL || process.env.AWS_S3_PUBLIC_URL || endpoint || "";

    if (!bucket) {
      return {
        uploadUrl: null,
        publicUrl: null,
        key: null,
        error: "Configuration de stockage manquante.",
      };
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
    ];

    if (!allowedTypes.includes(contentType)) {
      return {
        uploadUrl: null,
        publicUrl: null,
        key: null,
        error: "Type de fichier non autorisé. Formats acceptés : JPEG, PNG, WebP, GIF, AVIF.",
      };
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9.\-_]/g, "-");
    const ext = safeName.includes(".") ? safeName.split(".").pop() : "jpg";
    const stamp = Date.now();
    const key = `inspirations/${user.id}/${stamp}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

    const client = new S3Client({
      region,
      credentials:
        accessKeyId && secretAccessKey
          ? { accessKeyId, secretAccessKey }
          : undefined,
      ...(endpoint ? { endpoint } : {}),
    });

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(client, command, {
      expiresIn: 600,
    });

    const base = publicBase.replace(/\/$/, "");
    const publicUrl = `${base}/${key}`;

    return { uploadUrl, publicUrl, key, error: null };
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Échec de génération du lien de téléversement.";
    return {
      uploadUrl: null,
      publicUrl: null,
      key: null,
      error: message,
    };
  }
}
