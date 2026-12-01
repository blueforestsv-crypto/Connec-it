"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorBox,
  PageHeader,
  Pill,
  SearchInput,
  Skeleton,
  Table,
  Tabs,
  Td,
  Th,
} from "@/components/ui";
import { apiGet, apiPatch } from "@/lib/api";
import { MODALITIES, OFFER_TYPES, shortDate } from "@/lib/format";
import type { CompanyDashboard, OfferSummary } from "@/lib/types";
import { useResource } from "@/lib/useResource";

type Filter = "open" | "closed" | "all";

export default function VacantesPage() {
  return (
    <DashboardLayout>
      <Vacantes />
    </DashboardLayout>
  );
}

function Vacantes() {
  // El panel trae mis vacantes con sus postulantes.
  const { data, setData, error, setError, reload } = useResource(() =>
    apiGet<CompanyDashboard>("/company/dashboard")
  );
  const offers = data?.offers ?? null;
  const [filter, setFilter] = useState<Filter>("open");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  async function toggle(offer: OfferSummary) {
    try {
      setBusy(offer.id);
      await apiPatch(`/publications/${offer.id}/close`, { closed: !offer.is_closed });
      setData(
        (d) =>
          d && {
            ...d,
            offers: d.offers.map((o) =>
              o.id === offer.id ? { ...o, is_closed: !o.is_closed } : o
            ),
          }
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la vacante.");
    } finally {
      setBusy(null);
    }
  }

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return (offers ?? []).filter(
      (o) =>
        (filter === "all" || (filter === "open" ? !o.is_closed : o.is_closed)) &&
        (!text || o.title.toLowerCase().includes(text))
    );
  }, [offers, filter, query]);

  return (
    <>
      <PageHeader
        title="Vacantes"
        description="Se publican en Empleos de Connect Do. Al cerrar una, sigue visible pero deja de recibir postulaciones."
        actions={
          <ButtonLink href="/vacantes/nueva">
            <Plus className="h-4 w-4" /> Nueva vacante
          </ButtonLink>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "open", label: "Abiertas", count: offers?.filter((o) => !o.is_closed).length },
            { value: "closed", label: "Cerradas", count: offers?.filter((o) => o.is_closed).length },
            { value: "all", label: "Todas", count: offers?.length },
          ]}
        />
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Buscar vacante"
          className="sm:w-64"
        />
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      {!offers ? (
        <Skeleton className="h-64" />
      ) : visible.length === 0 ? (
        <EmptyState
          title={offers.length === 0 ? "Todavía no publicas vacantes" : "Nada por aquí"}
          description={
            offers.length === 0
              ? "Tu primera vacante aparecerá en Empleos de Connect Do y avisará a quienes tengan alertas parecidas."
              : "Prueba con otro filtro o búsqueda."
          }
          action={
            offers.length === 0 && (
              <ButtonLink href="/vacantes/nueva">Publicar vacante</ButtonLink>
            )
          }
        />
      ) : (
        <>
        {/* Pantallas angostas: tarjetas. */}
        <ul className="space-y-2 xl:hidden">
          {visible.map((offer) => (
            <li key={offer.id}>
              <Card className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/vacantes/${offer.id}`} className="font-medium hover:underline">
                      {offer.title}
                    </Link>
                    <p className="text-[0.75rem] text-subtle">
                      {[
                        OFFER_TYPES[offer.type] ?? offer.type,
                        offer.modality && (MODALITIES[offer.modality] ?? offer.modality),
                        offer.location,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  {offer.is_closed ? <Pill>Cerrada</Pill> : <Pill tone="go">Abierta</Pill>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8125rem] text-muted">
                  <span>
                    <span className="tabular font-mono font-semibold text-ink">{offer.applicants}</span>{" "}
                    postulantes
                  </span>
                  {offer.new_applicants > 0 && (
                    <span className="text-brand">
                      <span className="tabular font-mono font-semibold">{offer.new_applicants}</span> nuevas
                    </span>
                  )}
                  <span className="font-mono text-[0.75rem] text-subtle">
                    {shortDate(offer.created_at)}
                  </span>
                  <Button
                    size="sm"
                    className="ml-auto"
                    variant={offer.is_closed ? "secondary" : "danger"}
                    loading={busy === offer.id}
                    onClick={() => toggle(offer)}
                  >
                    {offer.is_closed ? "Reabrir" : "Cerrar"}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>

        {/* Pantallas anchas: tabla. */}
        <div className="hidden xl:block">
        <Table>
          <thead>
            <tr>
              <Th>Vacante</Th>
              <Th>Estado</Th>
              <Th className="text-right">Postulantes</Th>
              <Th className="text-right">Nuevas</Th>
              <Th>Publicada</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {visible.map((offer) => (
              <tr key={offer.id} className="hover:bg-canvas/70">
                <Td>
                  <Link href={`/vacantes/${offer.id}`} className="font-medium hover:underline">
                    {offer.title}
                  </Link>
                  <p className="text-[0.75rem] text-subtle">
                    {[
                      OFFER_TYPES[offer.type] ?? offer.type,
                      offer.modality && (MODALITIES[offer.modality] ?? offer.modality),
                      offer.location,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </Td>
                <Td>
                  {offer.is_closed ? <Pill>Cerrada</Pill> : <Pill tone="go">Abierta</Pill>}
                </Td>
                <Td className="tabular text-right">{offer.applicants}</Td>
                <Td className="tabular text-right">
                  {offer.new_applicants > 0 ? (
                    <span className="font-medium text-brand">{offer.new_applicants}</span>
                  ) : (
                    <span className="text-subtle">0</span>
                  )}
                </Td>
                <Td className="whitespace-nowrap text-[0.8125rem] text-muted">
                  {shortDate(offer.created_at)}
                </Td>
                <Td className="text-right">
                  <Button
                    size="sm"
                    variant={offer.is_closed ? "secondary" : "danger"}
                    loading={busy === offer.id}
                    onClick={() => toggle(offer)}
                  >
                    {offer.is_closed ? "Reabrir" : "Cerrar"}
                  </Button>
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
