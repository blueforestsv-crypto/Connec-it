"use client";

// Selector de imágenes para publicaciones: cada foto se sube a Cloudinary
// apenas se elige (con barra de avance), se puede quitar o reintentar.
import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

import { uploadImage } from "@/lib/upload";
import type { UploadedImage } from "@/lib/upload";

export type PickedImage = {
  id: string;
  preview: string; // vista local mientras sube
  file: File;
  progress: number;
  uploaded?: UploadedImage;
  error?: string;
};

export function useImageUploads(max: number) {
  const [images, setImages] = useState<PickedImage[]>([]);
  const [limitHit, setLimitHit] = useState(false);
  const previews = useRef<string[]>([]);

  // Liberar las vistas locales al salir de la página.
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function patch(id: string, change: Partial<PickedImage>) {
    setImages((list) => list.map((p) => (p.id === id ? { ...p, ...change } : p)));
  }

  async function upload(image: PickedImage) {
    patch(image.id, { progress: 0, error: undefined });
    try {
      const uploaded = await uploadImage(image.file, "post", (progress) =>
        patch(image.id, { progress })
      );
      patch(image.id, { uploaded, progress: 1 });
    } catch (e) {
      patch(image.id, { error: e instanceof Error ? e.message : "No se pudo subir." });
    }
  }

  function add(files: FileList | null) {
    if (!files) return;
    const room = max - images.length;
    const all = [...files].filter((f) => f.type.startsWith("image/"));
    setLimitHit(all.length > room);
    const added = all.slice(0, Math.max(room, 0)).map((file) => {
      const preview = URL.createObjectURL(file);
      previews.current.push(preview);
      return { id: crypto.randomUUID(), preview, file, progress: 0 };
    });
    setImages((list) => [...list, ...added]);
    added.forEach(upload);
  }

  function remove(id: string) {
    setLimitHit(false);
    setImages((list) => list.filter((p) => p.id !== id));
  }

  return {
    images,
    add,
    remove,
    retry: upload,
    limitHit,
    uploading: images.some((p) => !p.uploaded && !p.error),
    failed: images.some((p) => p.error),
    /** Formato que espera el servidor en `media_items`. */
    mediaItems: () =>
      images
        .filter((p) => p.uploaded)
        .map((p) => ({
          type: "image" as const,
          url: p.uploaded!.url,
          width: p.uploaded!.width ?? null,
          height: p.uploaded!.height ?? null,
          file_name: p.file.name.slice(0, 255),
          mime_type: p.file.type || null,
          size_bytes: p.uploaded!.bytes,
        })),
  };
}

export function ImagePicker({
  uploads,
  max,
}: {
  uploads: ReturnType<typeof useImageUploads>;
  max: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { images, add, remove, retry, limitHit } = uploads;

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {images.map((image) => (
          <div
            key={image.id}
            className="relative aspect-square overflow-hidden rounded-md border border-line bg-sunken"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- vista local */}
            <img src={image.preview} alt="" className="h-full w-full object-cover" />
            {!image.uploaded && !image.error && (
              <div className="absolute inset-0 flex items-end bg-night/40">
                <div className="h-1 w-full bg-white/30">
                  <div
                    className="h-full bg-go-bright transition-[width]"
                    style={{ width: `${Math.round(image.progress * 100)}%` }}
                  />
                </div>
              </div>
            )}
            {image.error && (
              <button
                type="button"
                onClick={() => retry(image)}
                title={image.error}
                className="absolute inset-0 flex items-center justify-center bg-danger/85 p-1 text-center text-[0.6875rem] font-medium text-white"
              >
                No se subió · reintentar
              </button>
            )}
            <button
              type="button"
              aria-label="Quitar imagen"
              onClick={() => remove(image.id)}
              className="absolute right-1 top-1 rounded-full bg-night/70 p-1 text-white hover:bg-night"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {images.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line-strong text-muted transition hover:border-brand hover:bg-brand-soft hover:text-brand"
          >
            <ImagePlus className="h-5 w-5" />
            <span className="text-[0.75rem]">Agregar</span>
          </button>
        )}
      </div>
      {limitHit && (
        <p className="mt-2 text-[0.75rem] text-warn">Se agregaron solo las primeras {max}.</p>
      )}
      <input
        ref={input}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        data-testid="image-input"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** Vista previa estilo feed: 1 foto grande o cuadrícula de 2×2. */
export function ImageGrid({ urls }: { urls: string[] }) {
  if (!urls.length) return null;
  return (
    <div
      className={`grid gap-1 overflow-hidden rounded-md ${urls.length > 1 ? "grid-cols-2" : ""}`}
    >
      {urls.slice(0, 4).map((url, i) => (
        <div key={url + i} className="relative aspect-[4/3] bg-sunken">
          {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary o vista local */}
          <img src={url} alt="" className="h-full w-full object-cover" />
          {i === 3 && urls.length > 4 && (
            <div className="absolute inset-0 flex items-center justify-center bg-night/60 font-mono text-white">
              +{urls.length - 4}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
