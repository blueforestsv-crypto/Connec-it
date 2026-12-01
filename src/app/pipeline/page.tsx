"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GripVertical } from "lucide-react";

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
import { STATUS_LABELS, STATUS_ORDER, fullName, timeAgo } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function PipelinePage() {
  return (
    <DashboardLayout>
      <Pipeline />
    </DashboardLayout>
  );
}

const COLUMN_ACCENT: Record<ApplicationStatus, string> = {
  new: "border-t-sky-400",
  reviewed: "border-t-violet-400",
  contacted: "border-t-amber-400",
  interview: "border-t-emerald-400",
  selected: "border-t-green-400",
  rejected: "border-t-rose-400",
};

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
        eyebrow="Pipeline RRHH"
        title="Proceso de selección"
        description="Arrastra a cada persona a la siguiente etapa. El cambio se guarda al soltar."
        actions={
          <div className="w-64">
            <Select value={offer} onChange={(e) => setOffer(e.target.value)}>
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
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
          {STATUS_ORDER.map((s) => (
            <Skeleton key={s} className="h-80" />
          ))}
        </div>
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-4">
          <div className="grid auto-cols-[260px] grid-flow-col gap-3">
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
                    "flex min-h-[420px] flex-col rounded-2xl border border-t-4 border-white/10 bg-white/[0.02] p-3 transition",
                    COLUMN_ACCENT[status],
                    over === status && "bg-emerald-500/[0.06] ring-2 ring-emerald-500/40"
                  )}
                >
                  <header className="mb-3 flex items-center justify-between px-1">
                    <h2 className="text-sm font-semibold">{STATUS_LABELS[status]}</h2>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs tabular-nums text-slate-400">
                      {cards.length}
                    </span>
                  </header>
                  <div className="flex flex-1 flex-col gap-2">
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
                            "group cursor-grab rounded-xl border border-white/10 bg-slate-900/80 p-3 transition hover:border-white/25 active:cursor-grabbing",
                            dragging === application.id && "opacity-40"
                          )}
                        >
                          <div className="flex items-start gap-2">
                            <Avatar
                              name={name}
                              photo={application.student?.profile_image_base64}
                              size={32}
                            />
                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/candidatos/${application.student_id}`}
                                className="block truncate text-sm font-medium hover:underline"
                              >
                                {name}
                              </Link>
                              <p className="truncate text-xs text-slate-500">
                                {application.publication?.title}
                              </p>
                            </div>
                            <GripVertical className="h-4 w-4 shrink-0 text-slate-600 group-hover:text-slate-400" />
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <span className="whitespace-nowrap text-[11px] text-slate-500">
                              {timeAgo(application.created_at)}
                            </span>
                            {/* También sin arrastrar (pantallas táctiles). */}
                            <StatusSelect
                              value={application.status}
                              onChange={(next) => move(application.id, next)}
                            />
                          </div>
                        </article>
                      );
                    })}
                    {cards.length === 0 && (
                      <p className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-slate-600">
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
