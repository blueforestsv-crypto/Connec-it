// Retos: tipos y reglas compartidas por sus pantallas.
import type { Publication } from "./types";

export const MAX_WINNERS = 3;

/** Montón en que la empresa pone cada trabajo (privado). */
export type Pile = "finalist" | "maybe" | "no";

export const PILES: { value: Pile; label: string; plural: string; key: string }[] = [
  { value: "no", label: "Descartar", plural: "Descartados", key: "←" },
  { value: "maybe", label: "Tal vez", plural: "Tal vez", key: "↑" },
  { value: "finalist", label: "Finalista", plural: "Finalistas", key: "→" },
];

export type Work = {
  id: string;
  student_id: string;
  student_name: string;
  student_photo: string | null;
  career: string | null;
  university: string | null;
  text: string;
  link: string | null;
  media_items: { type: string; url?: string | null }[];
  is_winner: boolean;
  pile: Pile | null;
  updated_at: string;
};

export type ChallengeState = "open" | "judging" | "finished";

/** [now] se pasa desde fuera para que el resultado no cambie al repintar. */
export function challengeState(challenge: Publication, now: number): ChallengeState {
  if (challenge.is_closed) return "finished";
  const deadline = challenge.deadline_at ? new Date(challenge.deadline_at).getTime() : Infinity;
  return deadline <= now ? "judging" : "open";
}

export function timeLeft(challenge: Publication, now: number) {
  const state = challengeState(challenge, now);
  if (state === "finished") return "Terminado";
  if (state === "judging") return "Elige ganadores";
  if (!challenge.deadline_at) return "Abierto";
  const hours = (new Date(challenge.deadline_at).getTime() - now) / 3_600_000;
  const days = Math.floor(hours / 24);
  if (days >= 1) return days === 1 ? "Queda 1 día" : `Quedan ${days} días`;
  return hours >= 2 ? `Quedan ${Math.floor(hours)} horas` : "Termina pronto";
}

/** "React, Git" -> ["React", "Git"], sin repetidas. */
export function parseSkills(text: string) {
  const seen = new Map<string, string>();
  for (const part of text.split(/[,\n]/)) {
    const skill = part.trim().slice(0, 50);
    if (skill && !seen.has(skill.toLowerCase())) seen.set(skill.toLowerCase(), skill);
  }
  return [...seen.values()];
}
