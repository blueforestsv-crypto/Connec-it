"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check, Megaphone } from "lucide-react";

import { DashboardLayout, useCompany } from "@/components/layout/DashboardLayout";
import {
  Avatar,
  BackLink,
  Button,
  Card,
  EmptyState,
  ErrorBox,
  Input,
  Label,
  PageHeader,
  Skeleton,
  Tabs,
  cx,
} from "@/components/ui";
import { apiGet, apiPost } from "@/lib/api";
import {
  OBJECTIVES,
  OPPORTUNITY_TYPES,
  PLACEMENTS,
  audienceQuery,
  money,
  number,
  viewsFor,
  type Audience,
  type AudienceEstimate,
  type Campaign,
  type Objective,
  type Placement,
} from "@/lib/ads";
import { OFFER_TYPES, shortDate } from "@/lib/format";
import type { Publication } from "@/lib/types";
import { useResource } from "@/lib/useResource";

const STEPS = ["Campaña", "Conjunto de anuncios", "Anuncio"];

export default function NuevaCampanaPage() {
  return (
    <DashboardLayout>
      <NuevaCampana />
    </DashboardLayout>
  );
}

/** Fecha (aaaa-mm-dd) dentro de [days] días. */
function inDays(days: number) {
  const date = new Date(Date.now() + days * 86_400_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[0.8125rem] transition-colors",
        selected
          ? "border-brand bg-brand/10 font-medium text-brand"
          : "border-line-strong text-muted hover:border-brand/40 hover:text-ink"
      )}
    >
      {selected && <Check className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
}

function NuevaCampana() {
  const router = useRouter();
  const { me } = useCompany();
  const [step, setStep] = useState(0);

  // Paso 1
  const [name, setName] = useState("");
  const [objective, setObjective] = useState<Objective>("applications");

  // Paso 2
  const [audience, setAudience] = useState<Audience>({
    universities: [],
    careers: [],
    academic_levels: [],
  });
  const [budgetType, setBudgetType] = useState<"daily" | "total">("daily");
  const [amount, setAmount] = useState("3");
  const [endDate, setEndDate] = useState(inDays(7));
  const [placements, setPlacements] = useState<Placement[]>(["feed", "jobs"]);
  const [estimate, setEstimate] = useState<AudienceEstimate | null>(null);
  const [options, setOptions] = useState<AudienceEstimate | null>(null);

  // Paso 3
  const [publicationId, setPublicationId] = useState<string | null>(null);
  const { data: publications, error: pubError, reload } = useResource(() =>
    apiGet<Publication[]>("/publications?mine=true&limit=50")
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Tamaño estimado del público (y las opciones, la primera vez).
  const query = audienceQuery(audience);
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => {
      apiGet<AudienceEstimate>(`/ads/audience-estimate?${query}`)
        .then((value) => {
          if (!alive) return;
          setEstimate(value);
          setOptions((current) => current ?? value);
        })
        .catch(() => {});
    }, 300);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [query]);

  const allowedPlacements: Placement[] =
    objective === "applications" ? ["feed", "jobs"] : ["feed"];
  const activePlacements = placements.filter((p) => allowedPlacements.includes(p));

  // Hora en que se abrió la pantalla (para contar los días).
  const [openedAt] = useState(() => Date.now());
  const cents = Math.round(Number(amount) * 100);
  const days = Math.max(
    1,
    Math.ceil((new Date(`${endDate}T23:59:00`).getTime() - openedAt) / 86_400_000)
  );
  const totalCents = budgetType === "daily" ? cents * days : cents;

  const eligible = useMemo(
    () =>
      (publications ?? []).filter(
        (p) =>
          p.is_active &&
          p.visibility === "public" &&
          !p.is_closed &&
          (objective !== "applications" || OPPORTUNITY_TYPES.includes(p.type))
      ),
    [publications, objective]
  );
  const selected = eligible.find((p) => p.id === publicationId) ?? null;

  const stepValid = [
    name.trim().length > 0,
    cents >= 100 && cents <= 100_000 && days <= 90 && activePlacements.length > 0,
    selected !== null,
  ];

  function toggle(key: keyof Audience, value: string) {
    setAudience((a) => ({
      ...a,
      [key]: a[key].includes(value) ? a[key].filter((v) => v !== value) : [...a[key], value],
    }));
  }

  async function create() {
    if (!selected) return;
    try {
      setSaving(true);
      setError("");
      const campaign = await apiPost<Campaign>("/ads/campaigns", {
        name: name.trim(),
        objective,
        publication_id: selected.id,
        budget_type: budgetType,
        budget_cents: cents,
        ends_at: new Date(`${endDate}T23:59:00`).toISOString(),
        audience,
        placements: activePlacements,
      });
      router.push(`/campanas/${campaign.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo crear la campaña.");
      setSaving(false);
    }
  }

  const companyName = `${me.first_name} ${me.last_name}`.trim();

  return (
    <>
      <PageHeader
        back={<BackLink href="/campanas">Campañas</BackLink>}
        title="Crear campaña"
        description="Como en Meta: primero el objetivo, luego a quién y cuánto, y al final el anuncio."
      />

      <ol className="mb-6 flex flex-wrap gap-2">
        {STEPS.map((label, index) => (
          <li key={label}>
            <button
              type="button"
              disabled={index > step && !stepValid.slice(0, index).every(Boolean)}
              onClick={() => setStep(index)}
              className={cx(
                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.8125rem] disabled:opacity-50",
                index === step
                  ? "border-brand bg-brand text-white"
                  : index < step
                    ? "border-brand/40 text-brand"
                    : "border-line-strong text-muted"
              )}
            >
              <span className="font-mono">{index + 1}</span> {label}
            </button>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card className="space-y-6 p-6">
          {step === 0 && (
            <>
              <Input
                label="Nombre de la campaña"
                hint={`${name.length}/120`}
                maxLength={120}
                placeholder="Ej.: Pasantías de verano 2027"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <div>
                <Label>Objetivo</Label>
                <div className="grid gap-2 sm:grid-cols-3">
                  {(Object.keys(OBJECTIVES) as Objective[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setObjective(key);
                        setPublicationId(null);
                      }}
                      className={cx(
                        "rounded-lg border p-4 text-left transition-colors",
                        objective === key
                          ? "border-brand bg-brand/5"
                          : "border-line-strong hover:border-brand/40"
                      )}
                    >
                      <p className="font-medium">{OBJECTIVES[key].label}</p>
                      <p className="mt-1 text-[0.8125rem] text-muted">{OBJECTIVES[key].hint}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <Label hint="Vacío = todos los estudiantes">Público</Label>
                {!options ? (
                  <Skeleton className="h-20" />
                ) : (
                  <div className="space-y-3">
                    {(
                      [
                        ["universities", "Universidades"],
                        ["careers", "Carreras"],
                        ["academic_levels", "Nivel académico"],
                      ] as const
                    ).map(([key, title]) =>
                      options[key].length === 0 ? null : (
                        <div key={key}>
                          <p className="mb-1.5 text-[0.75rem] text-subtle">{title}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {options[key].slice(0, 30).map((value) => (
                              <Chip
                                key={value}
                                selected={audience[key].includes(value)}
                                onClick={() => toggle(key, value)}
                              >
                                {value}
                              </Chip>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>

              <div>
                <Label>Presupuesto</Label>
                <div className="flex flex-wrap items-end gap-3">
                  <Tabs
                    value={budgetType}
                    onChange={setBudgetType}
                    options={[
                      { value: "daily", label: "Diario" },
                      { value: "total", label: "Total" },
                    ]}
                  />
                  <div className="w-32">
                    <Input
                      type="number"
                      min={1}
                      max={1000}
                      step="0.5"
                      aria-label="Monto en dólares"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  <span className="pb-2 text-[0.8125rem] text-muted">USD</span>
                </div>
                {(cents < 100 || cents > 100_000) && (
                  <p className="mt-1.5 text-[0.8125rem] text-danger">
                    Elige entre $1 y $1,000.
                  </p>
                )}
              </div>

              <div className="w-56">
                <Input
                  type="date"
                  label="Termina el"
                  min={inDays(1)}
                  max={inDays(90)}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              <div>
                <Label>Ubicaciones</Label>
                <div className="flex flex-wrap gap-1.5">
                  {allowedPlacements.map((p) => (
                    <Chip
                      key={p}
                      selected={placements.includes(p)}
                      onClick={() =>
                        setPlacements((list) =>
                          list.includes(p) ? list.filter((x) => x !== p) : [...list, p]
                        )
                      }
                    >
                      {PLACEMENTS[p]}
                    </Chip>
                  ))}
                </div>
                {objective !== "applications" && (
                  <p className="mt-1.5 text-[0.75rem] text-subtle">
                    En Empleos solo se anuncian vacantes (objetivo Postulaciones).
                  </p>
                )}
              </div>
            </>
          )}

          {step === 2 &&
            (pubError ? (
              <ErrorBox message={pubError} onRetry={reload} />
            ) : !publications ? (
              <Skeleton className="h-48" />
            ) : eligible.length === 0 ? (
              <EmptyState
                title="No hay publicaciones para este objetivo"
                description={
                  objective === "applications"
                    ? "Publica una vacante abierta para conseguir postulaciones."
                    : "Haz una publicación pública desde la app o publica una vacante."
                }
              />
            ) : (
              <div>
                <Label>¿Qué publicación quieres promocionar?</Label>
                <ul className="max-h-[28rem] space-y-2 overflow-y-auto">
                  {eligible.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setPublicationId(p.id)}
                        className={cx(
                          "w-full rounded-lg border p-3 text-left transition-colors",
                          publicationId === p.id
                            ? "border-brand bg-brand/5"
                            : "border-line-strong hover:border-brand/40"
                        )}
                      >
                        <p className="line-clamp-1 font-medium">{p.title || p.description}</p>
                        <p className="text-[0.75rem] text-subtle">
                          {OFFER_TYPES[p.type] ?? "Publicación"} · {shortDate(p.created_at)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

          {error && <ErrorBox message={error} />}

          <div className="flex justify-between gap-2 border-t border-line pt-4">
            <Button
              variant="ghost"
              onClick={() => (step === 0 ? router.push("/campanas") : setStep(step - 1))}
            >
              {step === 0 ? "Cancelar" : "Atrás"}
            </Button>
            {step < 2 ? (
              <Button disabled={!stepValid[step]} onClick={() => setStep(step + 1)}>
                Siguiente
              </Button>
            ) : (
              <Button loading={saving} disabled={!stepValid.every(Boolean)} onClick={create}>
                Enviar a revisión
              </Button>
            )}
          </div>
        </Card>

        {/* Resumen y vista previa, como la columna derecha de Meta. */}
        <div className="space-y-4">
          <Card className="space-y-3 p-5 text-[0.875rem]">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-subtle">
              Resumen
            </p>
            <div>
              <p className="text-subtle">Tamaño estimado del público</p>
              <p className="tabular font-mono text-[1.5rem] font-semibold">
                {estimate ? number(estimate.people) : "—"}
              </p>
              <p className="text-[0.75rem] text-subtle">estudiantes en Connect Do</p>
            </div>
            <div>
              <p className="text-subtle">Vistas estimadas</p>
              <p className="tabular font-mono text-[1.5rem] font-semibold">
                hasta {number(viewsFor(totalCents))}
              </p>
              <p className="text-[0.75rem] text-subtle">
                {money(totalCents)} en {days} {days === 1 ? "día" : "días"}
              </p>
            </div>
            <p className="rounded-md bg-go/10 px-3 py-2 text-[0.8125rem] text-go">
              Gratis durante la fase de prueba.
            </p>
          </Card>

          {selected && (
            <Card className="p-4">
              <p className="mb-3 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-subtle">
                Vista previa en la app
              </p>
              <div className="rounded-lg border border-line p-3">
                <div className="flex items-center gap-2">
                  <Avatar name={companyName} size={28} />
                  <div className="leading-tight">
                    <p className="text-[0.8125rem] font-semibold">{companyName}</p>
                    <p className="text-[0.6875rem] text-subtle">Patrocinado</p>
                  </div>
                </div>
                {selected.title && <p className="mt-2 font-medium">{selected.title}</p>}
                <p className="mt-1 line-clamp-4 text-[0.8125rem] text-muted">
                  {selected.description}
                </p>
                <div className="mt-3 flex items-center justify-between rounded-md bg-brand/10 px-3 py-2 text-[0.8125rem]">
                  <span className="flex items-center gap-1.5 text-muted">
                    <Megaphone className="h-3.5 w-3.5" /> {OBJECTIVES[objective].label}
                  </span>
                  <span className="font-semibold text-brand">
                    {objective === "applications"
                      ? "Postularme"
                      : objective === "followers"
                        ? "Ver perfil"
                        : "Ver más"}
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
