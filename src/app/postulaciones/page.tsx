"use client";

import { useMemo, useState } from "react";
import { FileText, Search } from "lucide-react";

import { ApplicantList } from "@/components/applicants";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  EmptyState,
  ErrorBox,
  PageHeader,
  Select,
  Skeleton,
  StatCard,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import { STATUS_LABELS, STATUS_ORDER, fullName } from "@/lib/format";
import type { Application } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function PostulacionesPage() {
  return (
    <DashboardLayout>
      <Postulaciones />
    </DashboardLayout>
  );
}

function Postulaciones() {
  const {
    data: applications,
    setData: setApplications,
    error,
    reload,
  } = useResource(() => apiGet<Application[]>("/applications/received"));
  const [offer, setOffer] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");

  const offers = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of applications ?? []) {
      if (a.publication) map.set(a.publication_id, a.publication.title);
    }
    return [...map.entries()];
  }, [applications]);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return (applications ?? []).filter(
      (a) =>
        (!offer || a.publication_id === offer) &&
        (!status || a.status === status) &&
        (!text || fullName(a.student).toLowerCase().includes(text))
    );
  }, [applications, offer, status, query]);

  const count = (s: string) => applications?.filter((a) => a.status === s).length ?? 0;

  return (
    <>
      <PageHeader
        eyebrow="Postulaciones"
        title="Postulaciones recibidas"
        description="Revisa a cada persona, cambia su etapa y escríbele directamente a su chat de Connect Do."
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total" value={applications?.length ?? "—"} />
        <StatCard label="Nuevas" value={count("new")} tone="sky" />
        <StatCard label="En entrevista" value={count("interview")} tone="violet" />
        <StatCard label="Seleccionadas" value={count("selected")} tone="amber" />
      </section>

      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_220px_220px]">
        <label className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre…"
            className="w-full rounded-xl border border-white/10 bg-slate-900/60 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500/60"
          />
        </label>
        <Select value={offer} onChange={(e) => setOffer(e.target.value)}>
          <option value="">Todas las vacantes</option>
          {offers.map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todas las etapas</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      {!applications ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-7 w-7" />}
          title={applications.length === 0 ? "Aún no hay postulaciones" : "Sin resultados"}
          description={
            applications.length === 0
              ? "Cuando alguien se postule a tus vacantes desde Connect Do, aparecerá aquí."
              : "Prueba con otros filtros."
          }
        />
      ) : (
        <ApplicantList
          applications={visible}
          onChange={(updated) =>
            setApplications((list) =>
              list?.map((a) => (a.id === updated.id ? updated : a)) ?? null
            )
          }
        />
      )}
    </>
  );
}
