// Subida de imágenes a Cloudinary, igual que la app Connect Do: el
// servidor firma la subida y el archivo va directo a Cloudinary.
import { apiPost } from "./api";

export type UploadedImage = {
  url: string;
  width?: number;
  height?: number;
  bytes: number;
};

type Signed = {
  upload_url: string;
  api_key: string;
  signature: string;
  max_bytes: number;
  signed_fields?: Record<string, string>;
  timestamp: string;
  folder: string;
  allowed_formats: string;
};

const MAX_SIDE = 2000; // px: más que suficiente para el feed
const COMPRESS_OVER = 1.5 * 1024 * 1024; // comprimir si pesa más de 1,5 MB

/** Achica fotos grandes en el navegador antes de subirlas (más rápido). */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= COMPRESS_OVER) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.86)
  );
  return blob && blob.size < file.size ? blob : file;
}

/**
 * Sube una imagen. [purpose]: "post" (publicaciones) o "avatar" (logo).
 * [onProgress] recibe de 0 a 1.
 */
export async function uploadImage(
  file: File,
  purpose: "post" | "avatar",
  onProgress?: (progress: number) => void
): Promise<UploadedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Elige una imagen (JPG, PNG o WebP).");
  }
  const blob = await shrink(file);
  const signed = await apiPost<Signed>("/media/sign", { purpose, kind: "image" });
  if (signed.max_bytes && blob.size > signed.max_bytes) {
    throw new Error(
      `La imagen no puede pesar más de ${Math.round(signed.max_bytes / 1048576)} MB.`
    );
  }

  const form = new FormData();
  form.append("api_key", signed.api_key);
  form.append("signature", signed.signature);
  // Exactamente los campos firmados.
  const fields = signed.signed_fields ?? {
    timestamp: signed.timestamp,
    folder: signed.folder,
    allowed_formats: signed.allowed_formats,
  };
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  form.append("file", blob, file.name.replace(/\.\w+$/, "") + (blob === file ? "" : ".webp"));

  // XMLHttpRequest para poder mostrar el avance de la subida.
  const data = await new Promise<Record<string, unknown>>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", signed.upload_url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total);
    };
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) resolve(body);
        else reject(new Error(body?.error?.message ?? "No se pudo subir la imagen."));
      } catch {
        reject(new Error("No se pudo subir la imagen."));
      }
    };
    xhr.onerror = () => reject(new Error("Sin conexión: no se pudo subir la imagen."));
    xhr.send(form);
  });

  onProgress?.(1);
  return {
    url: String(data.secure_url),
    width: typeof data.width === "number" ? data.width : undefined,
    height: typeof data.height === "number" ? data.height : undefined,
    bytes: typeof data.bytes === "number" ? data.bytes : blob.size,
  };
}

/** Versión liviana de una imagen de Cloudinary (miniaturas). */
export function cloudinaryThumb(url: string, width = 600) {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/c_limit,w_${width},q_auto,f_auto/`);
}
