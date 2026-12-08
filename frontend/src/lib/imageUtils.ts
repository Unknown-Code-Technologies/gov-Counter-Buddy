/**
 * In-memory phone camera / gallery image normalizer.
 * - Accepts any `image/*` selected on iOS / Android (`jpeg`, `jpg`, `png`, `webp`, `heic`, `heif`).
 * - Converts `image/jpg`, browser-decodable `heic`/`heif`, or oversized (> 3.5 MB) camera photos
 *   in memory via `<canvas>` into a crisp `image/jpeg` (max 2200px) under the 10 MB API contract limit.
 * - Privacy rule: strictly in memory (never persisted to disk, IndexedDB, or CacheStorage).
 */

const CONTRACT_DIRECT_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const FAST_PATH_MAX_BYTES = 3.5 * 1024 * 1024; // 3.5 MB
const HARD_MAX_BYTES = 10 * 1024 * 1024; // 10 MB contract limit
const MAX_DIMENSION_PX = 2200;

const IMAGE_EXTENSION_RE = /\.(jpe?g|png|webp|heic|heif|bmp|gif)$/i;

export type ImagePrepError = "INVALID_TYPE" | "TOO_LARGE";

export class PhoneImageError extends Error {
  kind: ImagePrepError;

  constructor(kind: ImagePrepError) {
    super(kind);
    this.name = "PhoneImageError";
    this.kind = kind;
  }
}

function loadHtmlImage(blobUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image decode failed"));
    img.src = blobUrl;
  });
}

function canvasToJpegBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas JPEG encode failed"));
      },
      "image/jpeg",
      quality,
    );
  });
}

export async function preparePhoneImageForUpload(file: File): Promise<File> {
  const rawMime = (file.type || "").split(";")[0].trim().toLowerCase();
  const looksLikeImage =
    rawMime.startsWith("image/") ||
    (rawMime === "" && IMAGE_EXTENSION_RE.test(file.name));

  if (!looksLikeImage) {
    throw new PhoneImageError("INVALID_TYPE");
  }

  // Normalize non-standard "image/jpg" MIME reported by some mobile browsers
  const normalizedMime = rawMime === "image/jpg" ? "image/jpeg" : rawMime;

  // Fast path: already contract-valid MIME and compact size
  if (
    CONTRACT_DIRECT_MIMES.has(normalizedMime) &&
    file.size > 0 &&
    file.size <= FAST_PATH_MAX_BYTES
  ) {
    if (normalizedMime !== file.type) {
      return new File([file], file.name || "document.jpg", {
        type: normalizedMime,
      });
    }
    return file;
  }

  // Otherwise decode in memory and re-encode as crisp JPEG <= 2200px
  const tempUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(tempUrl);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) {
      throw new Error("Empty image dimensions");
    }

    const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable");
    }

    // White background so transparent PNGs convert cleanly to JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let blob = await canvasToJpegBlob(canvas, 0.86);
    if (blob.size > HARD_MAX_BYTES) {
      blob = await canvasToJpegBlob(canvas, 0.72);
    }
    if (blob.size > HARD_MAX_BYTES) {
      throw new PhoneImageError("TOO_LARGE");
    }

    const baseName = (file.name || "photo").replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch (err) {
    if (err instanceof PhoneImageError) {
      throw err;
    }
    // Fallback if canvas decoding isn't available for this format: allow if contract MIME & <= 10 MB
    if (CONTRACT_DIRECT_MIMES.has(normalizedMime)) {
      if (file.size > HARD_MAX_BYTES) {
        throw new PhoneImageError("TOO_LARGE");
      }
      return normalizedMime !== file.type
        ? new File([file], file.name || "document.jpg", {
            type: normalizedMime,
          })
        : file;
    }
    throw new PhoneImageError("INVALID_TYPE");
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}
