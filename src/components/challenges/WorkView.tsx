"use client";

import { ExternalLink, EyeOff } from "lucide-react";

import { Avatar } from "@/components/ui";
import type { Work } from "@/lib/challenges";
import { cloudinaryThumb } from "@/lib/upload";

/** Quién lo hizo; a ciegas, solo "Participante 3". */
export function WorkAuthor({
  work,
  alias,
  blind,
  size = 40,
}: {
  work: Work;
  alias: string;
  blind: boolean;
  size?: number;
}) {
  const studies = [work.career, work.university].filter(Boolean).join(" · ");
  return (
    <div className="flex min-w-0 items-center gap-3">
      {blind ? (
        <span
          className="flex shrink-0 items-center justify-center rounded-full bg-night text-go-bright"
          style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}
        >
          <EyeOff className="h-1/2 w-1/2" strokeWidth={1.75} />
        </span>
      ) : (
        <Avatar name={work.student_name} photo={work.student_photo} size={size} />
      )}
      <div className="min-w-0">
        <p className="truncate font-medium">{blind ? alias : work.student_name}</p>
        {!blind && studies && <p className="truncate text-[0.75rem] text-subtle">{studies}</p>}
      </div>
    </div>
  );
}

/** El trabajo: texto, enlace y fotos. A ciegas no se lee el enlace, que suele llevar el nombre. */
export function WorkBody({ work, blind }: { work: Work; blind: boolean }) {
  const photos = work.media_items.flatMap((m) => (m.url ? [m.url] : []));
  const safeLink = work.link && /^https?:\/\//i.test(work.link) ? work.link : null;
  return (
    <div className="space-y-4">
      <p className="whitespace-pre-line break-words text-[0.9375rem] leading-7">{work.text}</p>
      {safeLink && (
        <a
          href={safeLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex max-w-full items-center gap-1.5 text-[0.875rem] font-medium text-brand hover:underline"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          <span className="truncate">{blind ? "Abrir enlace del trabajo" : safeLink}</span>
        </a>
      )}
      {photos.length > 0 && (
        <div className={photos.length > 1 ? "grid grid-cols-2 gap-2" : ""}>
          {photos.map((url) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element -- fotos de Cloudinary */}
              <img
                src={cloudinaryThumb(url, 900)}
                alt="Foto del trabajo"
                draggable={false}
                className="max-h-80 w-full rounded-md border border-line bg-sunken object-contain"
              />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
