export type Media = { src: string; name: string; width: number; height: number };

/** Browser-only: shrinks a photo to web size, converts it to WebP and uploads it. */
export async function uploadPhoto(file: Blob, name: string): Promise<Media> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`"${name}" is not a photo this browser can open. Use JPG, PNG or WebP.`);
  }
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.84));
  if (!blob) throw new Error("The photo could not be converted.");

  const body = new FormData();
  body.set("file", new File([blob], name, { type: blob.type }));
  body.set("width", String(width));
  body.set("height", String(height));
  const res = await fetch("/api/media/", { method: "POST", body });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.src) throw new Error(data?.error ?? "The photo could not be uploaded.");
  return data;
}
