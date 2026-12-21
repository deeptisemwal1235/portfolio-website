"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const BUCKET = "portfolio-media";

const MAX_SIDE = 2000;

/**
 * Shrink photos before upload: at most 2000px on the long side, saved as WebP.
 * A phone photo of several MB becomes a few hundred KB, so pages load faster
 * and the image resizer has less to do. SVG, GIF (may be animated) and files
 * that are already small are uploaded as they are.
 */
async function compressImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type) || file.size < 300 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

export async function uploadImageToStorage(original: File): Promise<string> {
  const sb = createSupabaseBrowserClient();
  const file = await compressImage(original);
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const key = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(key, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw new Error(error.message);
  const { data } = sb.storage.from(BUCKET).getPublicUrl(key);
  return data.publicUrl;
}

/**
 * List images already in the bucket so admins can pick a previously-uploaded
 * file instead of re-uploading. Returns newest first (up to 100).
 */
export async function listBucketImages(): Promise<{ name: string; url: string; createdAt: string | null }[]> {
  const sb = createSupabaseBrowserClient();
  const { data, error } = await sb.storage.from(BUCKET).list("", {
    limit: 100,
    sortBy: { column: "created_at", order: "desc" },
  });
  if (error) throw new Error(error.message);
  return (data ?? [])
    .filter((f) => f.name && !f.name.endsWith("/") && /\.(jpe?g|png|gif|webp|avif|svg)$/i.test(f.name))
    .map((f) => ({
      name: f.name,
      url: sb.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl,
      createdAt: f.created_at ?? null,
    }));
}
