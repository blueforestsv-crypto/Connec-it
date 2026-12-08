// Entrevistas: tipos y textos compartidos por sus pantallas.
import { fullName } from "./format";
import type { Application } from "./types";

export const MAX_SLOTS = 3;
export const DURATIONS = [15, 30, 45, 60, 90];

export const MODES: Record<string, { label: string; place: string; hint: string }> = {
  video: {
    label: "Videollamada",
    place: "Enlace de la llamada",
    hint: "https://meet.google.com/…",
  },
  in_person: { label: "Presencial", place: "Dirección", hint: "Calle, número y referencia" },
  phone: { label: "Llamada telefónica", place: "Teléfono desde el que llamarás", hint: "2222-0000" },
};

/** "martes, 9 de diciembre" */
export function dayLabel(iso: string) {
  const text = new Date(iso).toLocaleDateString("es-SV", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function hourLabel(iso: string) {
  return new Date(iso).toLocaleTimeString("es-SV", { hour: "numeric", minute: "2-digit" });
}

/** "mar, 9 dic, 3:00 p. m." */
export function slotLabel(iso: string) {
  const day = new Date(iso).toLocaleDateString("es-SV", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  return `${day}, ${hourLabel(iso)}`;
}

/** Valor para <input type="datetime-local">, en la hora de esta computadora. */
export function toLocalInput(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** Descarga la entrevista para Google Calendar, Outlook o Apple. */
export function downloadIcs(application: Application) {
  const interview = application.interview;
  if (!interview?.starts_at) return;
  const start = new Date(interview.starts_at);
  const end = new Date(start.getTime() + interview.duration_minutes * 60_000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const safe = (text: string) =>
    text.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Connect It//Entrevistas//ES",
    "BEGIN:VEVENT",
    `UID:${application.id}@connect-it`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${safe(`Entrevista: ${fullName(application.student)}`)}`,
    `DESCRIPTION:${safe(application.publication?.title ?? "")}`,
    ...(interview.place ? [`LOCATION:${safe(interview.place)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "entrevista.ics";
  link.click();
  URL.revokeObjectURL(url);
}
