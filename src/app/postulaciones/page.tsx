"use client";

import { useMemo, useState } from "react";

import { ApplicantList } from "@/components/applicants";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  EmptyState,
  ErrorBox,
  PageHeader,
  SearchInput,
  Select,
  Skeleton,
  Tabs,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import { STATUS_LABELS, STATUS_ORDER, fullName } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/lib/types";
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
  const [stage, setStage] = useState<ApplicationStatus | "all">("all");
  const [query, setQuery] = useState("");

  const offers = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of applications ?? []) {
      if (a.publication) map.set(a.publication_id, a.publication.title);
    }
    return [...map.entries()];
  }, [applications]);

  const inOffer = useMemo(
    () => (applications ?? []).filter((a) => !offer || a.publication_id === offer),
    [applications, offer]
  );

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return inOffer.filter(
      (a) =>
        (stage === "all" || a.status === stage) &&
        (!text || fullName(a.student).toLowerCase().includes(text))
    );
  }, [inOffer, stage, query]);

  return (
    <>
      <PageHeader
        title="Postulaciones"
        description="Cambia la etapa de cada persona o escríbele: el mensaje le llega a su chat de Connect Do."
      />

      <div className="mb-4 overflow-x-auto">
        <Tabs
          value={stage}
          onChange={setStage}
          options={[
            { value: "all", label: "Todas", count: inOffer.length },
            ...STATUS_ORDER.map((s) => ({
              value: s,
              label: STATUS_LABELS[s],
              count: inOffer.filter((a) => a.status === s).length,
            })),
          ]}
        />
      </div>

      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_16.25rem]">
        <SearchInput value={query} onChange={setQuery} placeholder="Buscar por nombre" />
        <Select value={offer} onChange={(e) => setOffer(e.target.value)} aria-label="Vacante">
          <option value="">Todas las vacantes</option>
          {offers.map(([id, title]) => (
            <option key={id} value={id}>
              {title}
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
        <Skeleton className="h-80" />
      ) : visible.length === 0 ? (
        <EmptyState
          title={applications.length === 0 ? "Aún no hay postulaciones" : "Nadie por aquí"}
          description={
            applications.length === 0
              ? "Cuando alguien se postule a tus vacantes desde Connect Do, aparecerá en esta lista."
              : "Prueba con otra etapa, vacante o nombre."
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
