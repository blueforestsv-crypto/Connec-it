"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  BackLink,
  Button,
  Card,
  ErrorBox,
  Input,
  Notice,
  PageHeader,
  Pill,
  Skeleton,
  StatStrip,
} from "@/components/ui";
import { apiGet, apiPatch } from "@/lib/api";
import {
  OBJECTIVES,
  PLACEMENTS,
  STATUS,
  audienceLabel,
  budgetLabel,
  money,
  number,
  type Campaign,
} from "@/lib/ads";
import { shortDate } from "@/lib/format";
import { useResource } from "@/lib/useResource";

export default function CampanaPage() {
  return (
    <DashboardLayout>
      <CampanaDetail />
    </DashboardLayout>
  );
}

/** Vistas por día en barras, con los clics encima. */
function DailyChart({ daily }: { daily: NonNullable<Campaign["daily"]> }) {
  if (daily.length === 0) {
    return (
      <p className="py-10 text-center text-[0.875rem] text-muted">
        Aún no hay vistas. Aparecerán aquí día por día.
      </p>
    );
  }
  const max = Math.max(...daily.map((d) => d.impressions), 1);
  return (
    <div>
      <div className="flex h-40 items-end gap-1.5">
        {daily.map((d) => (
          <div
            key={d.day}
            className="group relative flex h-full max-w-12 flex-1 flex-col justify-end"
            title={`${d.day}: ${number(d.impressions)} vistas, ${number(d.clicks)} clics`}
          >
            <div
              className="rounded-t bg-brand/80 transition-colors group-hover:bg-brand"
              style={{ height: `${Math.max(2, (d.impressions / max) * 100)}%` }}
            />
            {d.clicks > 0 && (
              <span className="tabular absolute -top-5 inset-x-0 text-center font-mono text-[0.625rem] text-go">
                {d.clicks}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[0.6875rem] text-subtle">
        <span>{daily[0].day}</span>
        <span>{daily[daily.length - 1].day}</span>
      </div>
      <p className="mt-2 text-[0.75rem] text-subtle">
        Barras: vistas por día · número verde: clics.
      </p>
    </div>
  );
}

function CampanaDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: campaign, setData, error, setError, reload } = useResource(
    () => apiGet<Campaign>(`/ads/campaigns/${id}`),
    id
  );
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState("");
  const [endDate, setEndDate] = useState("");

  async function patch(body: Record<string, unknown>) {
    try {
      setBusy(true);
      await apiPatch<Campaign>(`/ads/campaigns/${id}`, body);
      // El detalle trae también los días.
      setData(await apiGet<Campaign>(`/ads/campaigns/${id}`));
      setEditing(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la campaña.");
    } finally {
      setBusy(false);
    }
  }

  if (!campaign) {
    return error ? <ErrorBox message={error} onRetry={reload} /> : <Skeleton className="h-96" />;
  }

  const status = STATUS[campaign.status];
  const canEdit = campaign.status !== "ended";

  function startEditing() {
    if (!campaign) return;
    setAmount(String(campaign.budget_cents / 100));
    setEndDate(campaign.ends_at.slice(0, 10));
    setEditing(true);
  }

  return (
    <>
      <PageHeader
        back={<BackLink href="/campanas">Campañas</BackLink>}
        title={campaign.name}
        description={`${OBJECTIVES[campaign.objective].label} · ${budgetLabel(campaign)} · ${shortDate(campaign.starts_at)} – ${shortDate(campaign.ends_at)}`}
        actions={
          <>
            <Pill tone={status.tone}>{status.label}</Pill>
            {campaign.status === "active" && (
              <Button variant="secondary" loading={busy} onClick={() => patch({ action: "pause" })}>
                Pausar
              </Button>
            )}
            {campaign.status === "paused" && (
              <Button loading={busy} onClick={() => patch({ action: "resume" })}>
                Reanudar
              </Button>
            )}
            {canEdit && (
              <Button variant="secondary" onClick={startEditing}>
                Editar
              </Button>
            )}
            {canEdit && campaign.status !== "in_review" && (
              <Button
                variant="danger"
                loading={busy}
                onClick={() => {
                  if (confirm("¿Terminar la campaña? No se puede deshacer.")) {
                    patch({ action: "end" });
                  }
                }}
              >
                Terminar
              </Button>
            )}
          </>
        }
      />

      <div className="mb-6 space-y-3">
        {campaign.status === "in_review" && (
          <Notice tone="warn">
            En revisión: la revisamos para que cumpla las normas de Connect Do. Te avisaremos en
            la app cuando se apruebe.
          </Notice>
        )}
        {campaign.status === "rejected" && (
          <Notice tone="warn">
            No fue aprobada{campaign.review_note ? `: ${campaign.review_note}` : "."} Edítala
            para enviarla otra vez a revisión.
          </Notice>
        )}
        {error && <ErrorBox message={error} />}
      </div>

      {editing && (
        <Card className="mb-6 space-y-4 p-5">
          <p className="text-[0.875rem] text-muted">
            Como en Meta, cambiar el presupuesto o las fechas vuelve a enviar la campaña a
            revisión.
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-40">
              <Input
                type="number"
                label={campaign.budget_type === "daily" ? "Presupuesto diario (USD)" : "Presupuesto total (USD)"}
                min={1}
                max={1000}
                step="0.5"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="w-48">
              <Input
                type="date"
                label="Termina el"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <Button
              loading={busy}
              onClick={() =>
                patch({
                  budget_cents: Math.round(Number(amount) * 100),
                  ends_at: new Date(`${endDate}T23:59:00`).toISOString(),
                })
              }
            >
              Guardar y enviar a revisión
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancelar
            </Button>
          </div>
        </Card>
      )}

      <div className="mb-6">
        <StatStrip
          items={[
            {
              label: OBJECTIVES[campaign.objective].result,
              value: number(campaign.results),
              accent: true,
            },
            { label: "Vistas", value: number(campaign.impressions) },
            { label: "Clics", value: number(campaign.clicks), hint: `CTR ${campaign.ctr}%` },
            { label: "Gasto", value: money(campaign.spend_cents), hint: "No se cobra en la prueba" },
          ]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card className="p-5">
          <p className="mb-6 font-medium">Rendimiento por día</p>
          <DailyChart daily={campaign.daily ?? []} />
        </Card>
        <Card className="space-y-4 p-5 text-[0.875rem]">
          <div>
            <p className="text-subtle">Anuncio</p>
            <p className="font-medium">{campaign.publication_title}</p>
          </div>
          <div>
            <p className="text-subtle">Público</p>
            <p>{audienceLabel(campaign.audience)}</p>
          </div>
          <div>
            <p className="text-subtle">Ubicaciones</p>
            <p>{campaign.placements.map((p) => PLACEMENTS[p]).join(", ")}</p>
          </div>
          <div>
            <p className="text-subtle">Costo por resultado</p>
            <p className="tabular font-mono">
              {campaign.results ? money(campaign.spend_cents / campaign.results) : "—"}
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
