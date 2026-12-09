/** Campañas de anuncios (como en Meta): tipos y textos. */

export type Objective = "reach" | "applications" | "followers";
export type CampaignStatus = "in_review" | "active" | "paused" | "rejected" | "ended";
export type Placement = "feed" | "jobs";

export type Audience = {
  universities: string[];
  careers: string[];
  academic_levels: string[];
};

export type Campaign = {
  id: string;
  name: string;
  objective: Objective;
  status: CampaignStatus;
  review_note: string | null;
  created_at: string;
  budget_type: "daily" | "total";
  budget_cents: number;
  starts_at: string;
  ends_at: string;
  audience: Audience;
  placements: Placement[];
  publication_id: string;
  publication_title: string;
  publication_type: string;
  impressions: number;
  clicks: number;
  ctr: number;
  spend_cents: number;
  results: number;
  daily: { day: string; impressions: number; clicks: number; spend_cents: number }[] | null;
};

export type AudienceEstimate = Audience & { people: number };

export type Billing = {
  test_phase: boolean;
  note: string;
  cpm_cents: number;
  month_cents: number;
  total_cents: number;
  campaigns: { id: string; name: string; month_cents: number; total_cents: number }[];
};

/** Igual que ADS_CPM_CENTS del servidor (solo para estimar). */
export const CPM_CENTS = 200;

export const OPPORTUNITY_TYPES = ["job", "internship", "social_service", "freelance"];

export const OBJECTIVES: Record<Objective, { label: string; hint: string; result: string }> = {
  reach: {
    label: "Alcance",
    hint: "Que más estudiantes vean tu publicación.",
    result: "Vistas",
  },
  applications: {
    label: "Postulaciones",
    hint: "Que más estudiantes se postulen a una vacante.",
    result: "Postulaciones",
  },
  followers: {
    label: "Seguidores",
    hint: "Que más estudiantes sigan a tu empresa.",
    result: "Seguidores nuevos",
  },
};

export const STATUS: Record<CampaignStatus, { label: string; tone: "neutral" | "go" | "brand" | "warn" }> = {
  in_review: { label: "En revisión", tone: "warn" },
  active: { label: "Activa", tone: "go" },
  paused: { label: "Pausada", tone: "neutral" },
  rejected: { label: "Rechazada", tone: "warn" },
  ended: { label: "Terminada", tone: "neutral" },
};

export const PLACEMENTS: Record<Placement, string> = {
  feed: "Inicio de Connect Do",
  jobs: "Empleos",
};

/** $3, $2.50 o $0.004 (los gastos de prueba son pequeños). */
export function money(cents: number) {
  const dollars = cents / 100;
  if (dollars !== 0 && Math.abs(dollars) < 0.01) return `$${dollars.toFixed(3)}`;
  return `$${dollars.toLocaleString("es-SV", {
    minimumFractionDigits: Number.isInteger(dollars) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Vistas aproximadas que paga esa cantidad. */
export function viewsFor(cents: number) {
  return Math.floor((cents * 1000) / CPM_CENTS);
}

export function number(value: number) {
  return value.toLocaleString("es-SV");
}

export function budgetLabel(c: Pick<Campaign, "budget_cents" | "budget_type">) {
  return `${money(c.budget_cents)} ${c.budget_type === "daily" ? "al día" : "en total"}`;
}

export function audienceLabel(audience: Audience) {
  const all = [...audience.universities, ...audience.careers, ...audience.academic_levels];
  return all.length ? all.join(", ") : "Todos los estudiantes";
}

/** Consulta para el tamaño estimado del público. */
export function audienceQuery(audience: Audience) {
  const params = new URLSearchParams();
  audience.universities.forEach((v) => params.append("universities", v));
  audience.careers.forEach((v) => params.append("careers", v));
  audience.academic_levels.forEach((v) => params.append("academic_levels", v));
  return params.toString();
}
