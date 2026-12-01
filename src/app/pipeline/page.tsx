"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { StatusSelect, updateStatus } from "@/components/applicants";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Avatar,
  ErrorBox,
  PageHeader,
  Select,
  Skeleton,
  cx,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import {
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_STYLES,
  fullName,
  timeAgo,
} from "@/lib/format";
import type { Application, ApplicationStatus } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function PipelinePage() {
  return (
    <DashboardLayout>
      <Pipeline />
    </DashboardLayout>
  );
}

function Pipeline() {
  const {
    data: applications,
    setData: setApplications,
    error,
    setError,
    reload,
  } = useResource(() => apiGet<Application[]>("/applications/received"));
  const [offer, setOffer] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<ApplicationStatus | null>(null);

  const offers = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of applications ?? []) {
      if (a.publication) map.set(a.publication_id, a.publication.title);
    }
    return [...map.entries()];
  }, [applications]);

  const visible = (applications ?? []).filter((a) => !offer || a.publication_id === offer);

  async function move(applicationId: string, status: ApplicationStatus) {
    const application = applications?.find((a) => a.id === applicationId);
    if (!application || application.status === status) return;
    // Se mueve al instante; si el servidor falla, vuelve a su lugar.
    const replace = (next: Application) =>
      setApplications((list) => list?.map((a) => (a.id === next.id ? next : a)) ?? null);
    replace({ ...application, status });
    try {
      await updateStatus(application, status);
    } catch (e) {
      replace(application);
      setError(e instanceof Error ? e.message : "No se pudo mover a la persona.");
    }
  }

  return (
    <>
      <PageHeader
        title="Pipeline"
        description="Arrastra a cada persona a su siguiente etapa; el cambio se guarda al soltarla."
        actions={
          <div className="w-60">
            <Select value={offer} onChange={(e) => setOffer(e.target.value)} aria-label="Vacante">
              <option value="">Todas las vacantes</option>
              {offers.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </Select>
          </div>
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      {!applications ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
          <div className="grid auto-cols-[15.5rem] grid-flow-col gap-3">
            {STATUS_ORDER.map((status) => {
              const cards = visible.filter((a) => a.status === status);
              return (
                <section
                  key={status}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(status);
                  }}
                  onDragLeave={() => setOver((s) => (s === status ? null : s))}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData("text/plain");
                    setOver(null);
                    setDragging(null);
                    if (id) move(id, status);
                  }}
                  className={cx(
                    "flex min-h-[28.75rem] flex-col rounded-lg bg-sunken/70 p-2 transition-colors",
                    over === status && "bg-brand-soft ring-1 ring-brand/30"
                  )}
                >
                  <header className="flex items-center gap-2 px-2 pb-2 pt-1">
                    <span className={cx("h-2 w-2 rounded-full", STATUS_STYLES[status].dot)} />
                    <h2 className="text-[0.8125rem] font-semibold">{STATUS_LABELS[status]}</h2>
                    <span className="tabular ml-auto text-[0.75rem] text-subtle">{cards.length}</span>
                  </header>
                  <div className="flex flex-1 flex-col gap-1.5">
                    {cards.map((application) => {
                      const name = fullName(application.student);
                      return (
                        <article
                          key={application.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", application.id);
                            e.dataTransfer.effectAllowed = "move";
                            setDragging(application.id);
                          }}
                          onDragEnd={() => {
                            setDragging(null);
                            setOver(null);
                          }}
                          className={cx(
                            "cursor-grab rounded-md border border-line bg-surface p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:border-line-strong active:cursor-grabbing",
                            dragging === application.id && "opacity-40"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <Avatar
                              name={name}
                              photo={application.student?.profile_image_base64}
                              size={26}
                            />
                            <Link
                              href={`/candidatos/${application.student_id}`}
                              className="truncate text-[0.8125rem] font-medium hover:underline"
                            >
                              {name}
                            </Link>
                          </div>
                          <p className="mt-1.5 truncate text-[0.75rem] text-muted">
                            {application.publication?.title}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="min-w-0 truncate text-[0.6875rem] text-subtle">
                              {timeAgo(application.created_at)}
                            </span>
                            {/* Para mover sin arrastrar (pantallas táctiles). */}
                            <div className="shrink-0">
                              <StatusSelect
                                value={application.status}
                                onChange={(next) => move(application.id, next)}
                              />
                            </div>
                          </div>
                        </article>
                      );
                    })}
                    {cards.length === 0 && (
                      <p className="flex flex-1 items-center justify-center rounded-md border border-dashed border-line-strong text-[0.75rem] text-subtle">
                        Suelta aquí
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
