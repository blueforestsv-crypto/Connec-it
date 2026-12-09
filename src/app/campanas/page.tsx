"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  ButtonLink,
  Card,
  EmptyState,
  ErrorBox,
  Notice,
  PageHeader,
  Pill,
  Skeleton,
  StatStrip,
  Table,
  Tabs,
  Td,
  Th,
  cx,
} from "@/components/ui";
import { apiGet, apiPatch } from "@/lib/api";
import {
  OBJECTIVES,
  STATUS,
  budgetLabel,
  money,
  number,
  type Campaign,
} from "@/lib/ads";
import { shortDate } from "@/lib/format";
import { useResource } from "@/lib/useResource";

type Filter = "all" | "active" | "in_review" | "ended";

export default function CampanasPage() {
  return (
    <DashboardLayout>
      <Campanas />
    </DashboardLayout>
  );
}

/** Interruptor activa/pausada, como en el Administrador de anuncios. */
function Toggle({
  campaign,
  busy,
  onToggle,
}: {
  campaign: Campaign;
  busy: boolean;
  onToggle: () => void;
}) {
  const on = campaign.status === "active";
  const enabled = campaign.status === "active" || campaign.status === "paused";
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={on ? "Pausar campaña" : "Reanudar campaña"}
      disabled={!enabled || busy}
      onClick={onToggle}
      className={cx(
        "relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        on ? "bg-brand" : "bg-line-strong"
      )}
    >
      <span
        className={cx(
          "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
          on ? "left-[1.125rem]" : "left-0.5"
        )}
      />
    </button>
  );
}

function Campanas() {
  const { data: campaigns, setData, error, setError, reload } = useResource(() =>
    apiGet<Campaign[]>("/ads/campaigns")
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [busy, setBusy] = useState<string | null>(null);

  async function toggle(campaign: Campaign) {
    try {
      setBusy(campaign.id);
      const updated = await apiPatch<Campaign>(`/ads/campaigns/${campaign.id}`, {
        action: campaign.status === "active" ? "pause" : "resume",
      });
      setData((list) => list && list.map((c) => (c.id === updated.id ? updated : c)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la campaña.");
    } finally {
      setBusy(null);
    }
  }

  const visible = useMemo(
    () =>
      (campaigns ?? []).filter(
        (c) =>
          filter === "all" ||
          c.status === filter ||
          (filter === "active" && c.status === "paused") ||
          (filter === "ended" && c.status === "rejected")
      ),
    [campaigns, filter]
  );

  const totals = useMemo(() => {
    const list = campaigns ?? [];
    const impressions = list.reduce((sum, c) => sum + c.impressions, 0);
    const clicks = list.reduce((sum, c) => sum + c.clicks, 0);
    return {
      impressions,
      clicks,
      ctr: impressions ? Math.round((clicks / impressions) * 10000) / 100 : 0,
      spend: list.reduce((sum, c) => sum + c.spend_cents, 0),
      active: list.filter((c) => c.status === "active").length,
    };
  }, [campaigns]);

  return (
    <>
      <PageHeader
        title="Campañas"
        description="Promociona tus vacantes y publicaciones en Connect Do. Cada campaña pasa por revisión antes de mostrarse."
        actions={
          <ButtonLink href="/campanas/nueva">
            <Plus className="h-4 w-4" /> Crear campaña
          </ButtonLink>
        }
      />

      <div className="mb-6">
        <Notice tone="go">
          Fase de prueba: los anuncios son gratis. Ves el gasto como si se cobrara, para que
          sepas cuánto costaría.{" "}
          <Link href="/facturacion" className="font-medium underline">
            Ver facturación
          </Link>
        </Notice>
      </div>

      <div className="mb-6">
        <StatStrip
          items={[
            { label: "Vistas", value: number(totals.impressions), accent: true },
            { label: "Clics", value: number(totals.clicks), hint: `CTR ${totals.ctr}%` },
            { label: "Gasto", value: money(totals.spend), hint: "No se cobra en la prueba" },
            { label: "Activas", value: totals.active },
          ]}
        />
      </div>

      <div className="mb-4">
        <Tabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Todas", count: campaigns?.length },
            {
              value: "active",
              label: "En curso",
              count: campaigns?.filter((c) => c.status === "active" || c.status === "paused")
                .length,
            },
            {
              value: "in_review",
              label: "En revisión",
              count: campaigns?.filter((c) => c.status === "in_review").length,
            },
            {
              value: "ended",
              label: "Terminadas",
              count: campaigns?.filter((c) => c.status === "ended" || c.status === "rejected")
                .length,
            },
          ]}
        />
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      {!campaigns ? (
        <Skeleton className="h-64" />
      ) : visible.length === 0 ? (
        <EmptyState
          title={campaigns.length === 0 ? "Todavía no tienes campañas" : "Nada por aquí"}
          description={
            campaigns.length === 0
              ? "Crea tu primera campaña para que más estudiantes vean tus vacantes."
              : "Prueba con otro filtro."
          }
          action={
            campaigns.length === 0 && (
              <ButtonLink href="/campanas/nueva">Crear campaña</ButtonLink>
            )
          }
        />
      ) : (
        <>
          {/* Pantallas angostas: tarjetas. */}
          <ul className="space-y-2 xl:hidden">
            {visible.map((c) => (
              <li key={c.id}>
                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    <Toggle campaign={c} busy={busy === c.id} onToggle={() => toggle(c)} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/campanas/${c.id}`} className="font-medium hover:underline">
                        {c.name}
                      </Link>
                      <p className="text-[0.75rem] text-subtle">
                        {OBJECTIVES[c.objective].label} · {budgetLabel(c)}
                      </p>
                    </div>
                    <Pill tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Pill>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
                    <span>
                      <b className="tabular font-mono text-ink">{number(c.impressions)}</b> vistas
                    </span>
                    <span>
                      <b className="tabular font-mono text-ink">{number(c.clicks)}</b> clics
                    </span>
                    <span>
                      <b className="tabular font-mono text-ink">{number(c.results)}</b>{" "}
                      {OBJECTIVES[c.objective].result.toLowerCase()}
                    </span>
                    <span>
                      <b className="tabular font-mono text-ink">{money(c.spend_cents)}</b> gastado
                    </span>
                  </div>
                </Card>
              </li>
            ))}
          </ul>

          {/* Pantallas anchas: tabla como la de Meta. */}
          <div className="hidden xl:block">
            <Table>
              <thead>
                <tr>
                  <Th>Activa</Th>
                  <Th>Campaña</Th>
                  <Th>Estado</Th>
                  <Th>Presupuesto</Th>
                  <Th className="text-right">Resultados</Th>
                  <Th className="text-right">Vistas</Th>
                  <Th className="text-right">Clics</Th>
                  <Th className="text-right">CTR</Th>
                  <Th className="text-right">Gasto</Th>
                  <Th>Termina</Th>
                </tr>
              </thead>
              <tbody>
                {visible.map((c) => (
                  <tr key={c.id} className="hover:bg-canvas/70">
                    <Td>
                      <Toggle campaign={c} busy={busy === c.id} onToggle={() => toggle(c)} />
                    </Td>
                    <Td>
                      <Link href={`/campanas/${c.id}`} className="font-medium hover:underline">
                        {c.name}
                      </Link>
                      <p className="text-[0.75rem] text-subtle">{OBJECTIVES[c.objective].label}</p>
                    </Td>
                    <Td>
                      <Pill tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Pill>
                    </Td>
                    <Td className="whitespace-nowrap text-[0.8125rem]">{budgetLabel(c)}</Td>
                    <Td className="tabular text-right">
                      {number(c.results)}
                      <p className="text-[0.6875rem] text-subtle">
                        {OBJECTIVES[c.objective].result}
                      </p>
                    </Td>
                    <Td className="tabular text-right">{number(c.impressions)}</Td>
                    <Td className="tabular text-right">{number(c.clicks)}</Td>
                    <Td className="tabular text-right">{c.ctr}%</Td>
                    <Td className="tabular text-right">{money(c.spend_cents)}</Td>
                    <Td className="whitespace-nowrap text-[0.8125rem] text-muted">
                      {shortDate(c.ends_at)}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </>
      )}
    </>
  );
}
