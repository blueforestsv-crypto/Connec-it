"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Calendar, MapPin, Monitor, Users } from "lucide-react";

import { ApplicantList } from "@/components/applicants";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Button,
  Card,
  EmptyState,
  ErrorBox,
  Pill,
  Skeleton,
  cx,
} from "@/components/ui";
import { apiGet, apiPatch } from "@/lib/api";
import {
  MODALITIES,
  OFFER_TYPES,
  STATUS_LABELS,
  STATUS_ORDER,
  shortDate,
} from "@/lib/format";
import type { Application, ApplicationStatus, Publication } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function VacanteDetailPage() {
  return (
    <DashboardLayout>
      <VacanteDetail />
    </DashboardLayout>
  );
}

function VacanteDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, setData, error, setError, reload } = useResource(async () => {
    const [offer, applicants] = await Promise.all([
      apiGet<Publication>(`/publications/${id}`),
      apiGet<Application[]>(`/applications/received?publication_id=${id}`),
    ]);
    return { offer, applicants };
  }, id);
  const offer = data?.offer ?? null;
  const applicants = data?.applicants ?? null;
  const setOffer = (next: Publication) => setData((d) => d && { ...d, offer: next });
  const setApplicants = (update: (list: Application[]) => Application[]) =>
    setData((d) => d && { ...d, applicants: update(d.applicants) });
  const [stage, setStage] = useState<ApplicationStatus | "">("");
  const [closing, setClosing] = useState(false);

  async function toggleClosed() {
    if (!offer) return;
    try {
      setClosing(true);
      setOffer(
        await apiPatch<Publication>(`/publications/${offer.id}/close`, {
          closed: !offer.is_closed,
        })
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la vacante.");
    } finally {
      setClosing(false);
    }
  }

  const visible = useMemo(
    () => (applicants ?? []).filter((a) => !stage || a.status === stage),
    [applicants, stage]
  );

  if (error && !offer) return <ErrorBox message={error} onRetry={reload} />;

  if (!offer || !applicants) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  return (
    <>
      <Link
        href="/vacantes"
        className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Vacantes
      </Link>

      <Card className="mb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{offer.title}</h1>
              {offer.is_closed ? <Pill>Cerrada</Pill> : <Pill tone="emerald">Abierta</Pill>}
            </div>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
              <span>{OFFER_TYPES[offer.type] ?? offer.type}</span>
              {offer.modality && (
                <span className="flex items-center gap-1">
                  <Monitor className="h-3.5 w-3.5" />
                  {MODALITIES[offer.modality] ?? offer.modality}
                </span>
              )}
              {offer.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {offer.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {shortDate(offer.created_at)}
              </span>
            </p>
          </div>
          <Button
            variant={offer.is_closed ? "primary" : "danger"}
            loading={closing}
            onClick={toggleClosed}
          >
            {offer.is_closed ? "Reabrir vacante" : "Cerrar vacante"}
          </Button>
        </div>
        <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-300">
          {offer.description}
        </p>
        {offer.is_closed && (
          <p className="mt-4 text-sm text-amber-300">
            Cerrada: sigue visible en Connect Do, pero ya no recibe postulaciones
            y no aparece en Empleos.
          </p>
        )}
      </Card>

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Users className="h-5 w-5 text-emerald-400" /> Postulantes
          <span className="text-slate-500">{applicants.length}</span>
        </h2>
        <div className="flex flex-wrap gap-1">
          {(["", ...STATUS_ORDER] as const).map((value) => {
            const count = value
              ? applicants.filter((a) => a.status === value).length
              : applicants.length;
            return (
              <button
                key={value || "all"}
                onClick={() => setStage(value)}
                className={cx(
                  "rounded-full px-3 py-1 text-xs font-semibold transition",
                  stage === value
                    ? "bg-emerald-500 text-white"
                    : "bg-white/[0.05] text-slate-400 hover:text-white"
                )}
              >
                {value ? STATUS_LABELS[value] : "Todos"} {count}
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className="mb-3 text-sm text-rose-300">{error}</p>}

      {visible.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title={applicants.length === 0 ? "Aún nadie se postula" : "Nadie en esta etapa"}
          description={
            applicants.length === 0
              ? "Comparte la vacante: aparece en Empleos de Connect Do y en tu perfil."
              : undefined
          }
        />
      ) : (
        <ApplicantList
          applications={visible}
          showOffer={false}
          onChange={(updated) =>
            setApplicants((list) => list.map((a) => (a.id === updated.id ? updated : a)))
          }
        />
      )}
    </>
  );
}
