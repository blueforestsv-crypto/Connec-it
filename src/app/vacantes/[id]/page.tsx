"use client";

import { useParams } from "next/navigation";
import { useMemo, useState } from "react";

import { ApplicantList } from "@/components/applicants";
import { ImageGrid } from "@/components/ImagePicker";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  BackLink,
  Button,
  Card,
  EmptyState,
  ErrorBox,
  Notice,
  PageHeader,
  Pill,
  Skeleton,
  Tabs,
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
import { cloudinaryThumb } from "@/lib/upload";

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
  const [stage, setStage] = useState<ApplicationStatus | "all">("all");
  const [closing, setClosing] = useState(false);

  async function toggleClosed() {
    if (!offer) return;
    try {
      setClosing(true);
      const next = await apiPatch<Publication>(`/publications/${offer.id}/close`, {
        closed: !offer.is_closed,
      });
      setData((d) => d && { ...d, offer: next });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la vacante.");
    } finally {
      setClosing(false);
    }
  }

  const visible = useMemo(
    () => (applicants ?? []).filter((a) => stage === "all" || a.status === stage),
    [applicants, stage]
  );

  if (error && !offer) return <ErrorBox message={error} onRetry={reload} />;

  if (!offer || !applicants) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-96" />
        <Skeleton className="h-40" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  const images = [
    ...(offer.media_items ?? [])
      .filter((m) => m.type === "image" && m.url)
      .map((m) => m.url as string),
    ...(offer.image_url ? [offer.image_url] : []),
  ];

  const meta = [
    OFFER_TYPES[offer.type] ?? offer.type,
    offer.modality && (MODALITIES[offer.modality] ?? offer.modality),
    offer.location,
    offer.response_days && `Respuesta en ${offer.response_days} días`,
    `Publicada el ${shortDate(offer.created_at)}`,
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        back={<BackLink href="/vacantes">Vacantes</BackLink>}
        title={offer.title}
        description={meta.join(" · ")}
        actions={
          <>
            {offer.is_closed ? <Pill>Cerrada</Pill> : <Pill tone="go">Abierta</Pill>}
            <Button
              variant={offer.is_closed ? "primary" : "danger"}
              loading={closing}
              onClick={toggleClosed}
            >
              {offer.is_closed ? "Reabrir vacante" : "Cerrar vacante"}
            </Button>
          </>
        }
      />

      {offer.is_closed && (
        <div className="mb-5">
          <Notice tone="warn">
            Cerrada: sigue visible en Connect Do, pero ya no recibe postulaciones
            y no aparece en Empleos.
          </Notice>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_18.75rem] [&>*]:min-w-0">
        <section className="min-w-0">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-[1.5rem]">Postulantes</h2>
            <span className="tabular text-[0.8125rem] text-muted">{applicants.length} en total</span>
          </div>
          {applicants.length > 0 && (
            <div className="mb-3 overflow-x-auto">
              <Tabs
                value={stage}
                onChange={setStage}
                options={[
                  { value: "all", label: "Todos", count: applicants.length },
                  ...STATUS_ORDER.map((s) => ({
                    value: s,
                    label: STATUS_LABELS[s],
                    count: applicants.filter((a) => a.status === s).length,
                  })),
                ]}
              />
            </div>
          )}
          {error && <p className="mb-3 text-[0.8125rem] text-danger">{error}</p>}
          {visible.length === 0 ? (
            <EmptyState
              title={applicants.length === 0 ? "Aún nadie se postula" : "Nadie en esta etapa"}
              description={
                applicants.length === 0
                  ? "La vacante aparece en Empleos de Connect Do y en el perfil de tu empresa."
                  : undefined
              }
            />
          ) : (
            <ApplicantList
              applications={visible}
              showOffer={false}
              onChange={(updated) =>
                setData(
                  (d) =>
                    d && {
                      ...d,
                      applicants: d.applicants.map((a) => (a.id === updated.id ? updated : a)),
                    }
                )
              }
            />
          )}
        </section>

        <Card className="h-fit p-5">
          <h2 className="mb-3 text-[0.8125rem] font-medium text-muted">Descripción</h2>
          {images.length > 0 && (
            <div className="mb-4">
              <ImageGrid urls={images.map((url) => cloudinaryThumb(url, 700))} />
            </div>
          )}
          <p className="whitespace-pre-line text-[0.875rem] leading-6 text-ink">
            {offer.description}
          </p>
          {(offer.skills ?? []).length > 0 && (
            <div className="mt-4 border-t border-line pt-4">
              <h3 className="mb-2 text-[0.8125rem] font-medium text-muted">Habilidades</h3>
              <div className="flex flex-wrap gap-1.5">
                {offer.skills!.map((skill) => (
                  <Pill key={skill} tone="brand">
                    {skill}
                  </Pill>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
