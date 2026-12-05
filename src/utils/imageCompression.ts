export interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  mimeType: string;
}

/**
 * Compresses an uploaded image File/Blob client-side to a square-friendly max dimension
 * before uploading to Supabase Storage or persisting locally.
 */
export async function compressAvatarImage(
  file: File,
  maxDimension = 480,
  quality = 0.82
): Promise<CompressedImageResult> {
  if (typeof document === "undefined" || typeof Image === "undefined") {
    const fallbackBlob = file.slice(0, file.size, file.type || "image/jpeg");
    return {
      blob: fallbackBlob,
      dataUrl: "",
      width: maxDimension,
      height: maxDimension,
      mimeType: file.type || "image/jpeg",
    };
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode uploaded image"));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable");
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const mimeType = "image/jpeg";
    const dataUrl = canvas.toDataURL(mimeType, quality);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Image compression failed"));
        },
        mimeType,
        quality
      );
    });

    return {
      blob,
      dataUrl,
      width: targetWidth,
      height: targetHeight,
      mimeType,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
