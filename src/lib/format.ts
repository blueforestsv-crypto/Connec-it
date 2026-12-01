import type { ApplicationStatus } from "./types";

export const STATUS_ORDER: ApplicationStatus[] = [
  "new",
  "reviewed",
  "contacted",
  "interview",
  "selected",
  "rejected",
];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "Nueva",
  reviewed: "Revisada",
  contacted: "Contactado",
  interview: "Entrevista",
  selected: "Seleccionado",
  rejected: "Descartado",
};

/** Colores de cada estado: insignia (fondo + texto) y punto. */
export const STATUS_STYLES: Record<ApplicationStatus, { badge: string; dot: string }> = {
  new: { badge: "bg-brand-soft text-brand", dot: "bg-brand" },
  reviewed: { badge: "bg-[#f1ebfb] text-[#6d3fc7]", dot: "bg-[#8b5cf6]" },
  contacted: { badge: "bg-warn-soft text-warn", dot: "bg-[#d97706]" },
  interview: { badge: "bg-[#e6f3f5] text-[#0e7490]", dot: "bg-[#0891b2]" },
  selected: { badge: "bg-go-soft text-go", dot: "bg-go" },
  rejected: { badge: "bg-sunken text-muted", dot: "bg-subtle" },
};

export const OFFER_TYPES: Record<string, string> = {
  job: "Empleo",
  internship: "Pasantía",
  social_service: "Servicio social",
  freelance: "Freelance",
};

export const MODALITIES: Record<string, string> = {
  remote: "Remoto",
  onsite: "Presencial",
  hybrid: "Híbrido",
};

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"];

export function fullName(person?: {
  first_name?: string | null;
  last_name?: string | null;
} | null) {
  if (!person) return "Sin nombre";
  return `${person.first_name ?? ""} ${person.last_name ?? ""}`.trim() || "Sin nombre";
}

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "?"
  );
}

/** "hace 5 min", "hace 3 h", "ayer", "12 nov". */
export function timeAgo(iso: string | null | undefined) {
  if (!iso) return "";
  const date = new Date(iso);
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "hace un momento";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.round(hours / 24);
  if (days === 1) return "ayer";
  if (days < 7) return `hace ${days} días`;
  return date.toLocaleDateString("es-SV", { day: "numeric", month: "short" });
}

export function shortDate(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-SV", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Foto del perfil: enlace de Cloudinary (o null si es base64 antiguo). */
export function photoUrl(value: string | null | undefined) {
  if (!value) return null;
  return value.startsWith("http") ? value : null;
}
