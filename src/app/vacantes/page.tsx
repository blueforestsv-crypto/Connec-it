"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Briefcase, FilePlus2, MapPin, Search, Sparkles } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorBox,
  PageHeader,
  Pill,
  Skeleton,
  cx,
} from "@/components/ui";
import { apiGet, apiPatch } from "@/lib/api";
import { MODALITIES, OFFER_TYPES, timeAgo } from "@/lib/format";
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

  const counts = {
    open: offers?.filter((o) => !o.is_closed).length ?? 0,
    closed: offers?.filter((o) => o.is_closed).length ?? 0,
    all: offers?.length ?? 0,
  };

  return (
    <>
      <PageHeader
        eyebrow="Vacantes"
        title="Tus vacantes"
        description="Empleos y pasantías publicados en Connect Do. Una vacante cerrada sigue visible pero ya no recibe postulaciones."
        actions={
          <ButtonLink href="/vacantes/nueva">
            <FilePlus2 className="h-4 w-4" /> Publicar vacante
          </ButtonLink>
        }
      />

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-1 rounded-xl bg-white/[0.04] p-1">
          {(
            [
              ["open", "Abiertas"],
              ["closed", "Cerradas"],
              ["all", "Todas"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={cx(
                "rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
                filter === value
                  ? "bg-emerald-500 text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              {label} <span className="ml-1 opacity-70">{counts[value]}</span>
            </button>
          ))}
        </div>
        <label className="relative md:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar vacante…"
            className="w-full rounded-xl border border-white/10 bg-slate-900/60 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500/60"
          />
        </label>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      {!offers ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-7 w-7" />}
          title={
            offers.length === 0 ? "Aún no publicas vacantes" : "Nada por aquí"
          }
          description={
            offers.length === 0
              ? "Tu primera vacante aparecerá en Empleos de Connect Do y avisará a quienes tengan alertas de empleo."
              : "Prueba con otro filtro o búsqueda."
          }
          action={
            offers.length === 0 && (
              <ButtonLink href="/vacantes/nueva">Publicar vacante</ButtonLink>
            )
          }
        />
      ) : (
        <div className="grid gap-3">
          {visible.map((offer) => (
            <Card
              key={offer.id}
              className={cx(
                "flex flex-col gap-4 transition hover:border-white/20 md:flex-row md:items-center",
                offer.is_closed && "opacity-70"
              )}
            >
              <Link href={`/vacantes/${offer.id}`} className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-lg font-semibold">{offer.title}</p>
                  {offer.is_closed ? (
                    <Pill>Cerrada</Pill>
                  ) : (
                    <Pill tone="emerald">Abierta</Pill>
                  )}
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-400">
                  <span>{OFFER_TYPES[offer.type] ?? offer.type}</span>
                  {offer.modality && <span>{MODALITIES[offer.modality] ?? offer.modality}</span>}
                  {offer.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {offer.location}
                    </span>
                  )}
                  <span className="text-slate-500">Publicada {timeAgo(offer.created_at)}</span>
                </p>
              </Link>

              <div className="flex items-center gap-3">
                <Link
                  href={`/vacantes/${offer.id}`}
                  className="rounded-xl bg-white/[0.04] px-4 py-2 text-center hover:bg-white/[0.08]"
                >
                  <p className="text-xl font-bold tabular-nums">{offer.applicants}</p>
                  <p className="text-xs text-slate-400">postulantes</p>
                </Link>
                {offer.new_applicants > 0 && (
                  <Pill tone="emerald">
                    <Sparkles className="h-3 w-3" /> {offer.new_applicants} nuevos
                  </Pill>
                )}
                <Button
                  variant={offer.is_closed ? "secondary" : "danger"}
                  loading={busy === offer.id}
                  onClick={() => toggle(offer)}
                >
                  {offer.is_closed ? "Reabrir" : "Cerrar"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
