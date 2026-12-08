"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import { CalendarCheck, CalendarDays, MapPin, Phone, Video } from "lucide-react";

import { InterviewDialog } from "@/components/InterviewDialog";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Avatar,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorBox,
  PageHeader,
  Pill,
  Skeleton,
  Tabs,
} from "@/components/ui";
import { apiDelete, apiGet } from "@/lib/api";
import { fullName } from "@/lib/format";
import { MODES, dayLabel, downloadIcs, hourLabel, slotLabel } from "@/lib/interviews";
import type { Application, Interview } from "@/lib/types";
import { useResource } from "@/lib/useResource";

type Scheduled = Application & { interview: Interview };
type View = "upcoming" | "waiting" | "past";

const ICONS = { video: Video, in_person: MapPin, phone: Phone };

export default function EntrevistasPage() {
  return (
    <DashboardLayout>
      <Entrevistas />
    </DashboardLayout>
  );
}

function endOf({ interview }: Scheduled) {
  return new Date(interview.starts_at ?? 0).getTime() + interview.duration_minutes * 60_000;
}

function Entrevistas() {
  const { data, setData, error, setError, reload } = useResource(() =>
    apiGet<Application[]>("/applications/received")
  );
  const [view, setView] = useState<View>("upcoming");
  const [editing, setEditing] = useState<Application | null>(null);
  const [now] = useState(() => Date.now());

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  const all = data.filter((a): a is Scheduled => Boolean(a.interview));
  const confirmed = all
    .filter((a) => a.interview.status === "confirmed" && a.interview.starts_at)
    .sort((a, b) => endOf(a) - endOf(b));
  const upcoming = confirmed.filter((a) => endOf(a) >= now);
  const past = confirmed.filter((a) => endOf(a) < now).reverse();
  // Primero quien dijo que no puede: espera nuevos horarios.
  const waiting = all
    .filter((a) => ["proposed", "declined"].includes(a.interview.status))
    .sort((a, b) => a.interview.status.localeCompare(b.interview.status));

  function replace(updated: Application) {
    setData((list) => list?.map((a) => (a.id === updated.id ? updated : a)) ?? null);
  }

  async function cancel(application: Application) {
    if (!confirm(`¿Cancelar la entrevista con ${fullName(application.student)}? Se le avisará.`)) {
      return;
    }
    try {
      setError("");
      replace(await apiDelete<Application>(`/applications/${application.id}/interview`));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cancelar.");
    }
  }

  // Las próximas, agrupadas por día.
  const days = new Map<string, Scheduled[]>();
  for (const a of upcoming) {
    const day = dayLabel(a.interview.starts_at!);
    days.set(day, [...(days.get(day) ?? []), a]);
  }

  return (
    <>
      <PageHeader
        title="Entrevistas"
        description="Tú propones horarios, cada persona elige el suyo y aquí queda tu agenda."
      />

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      <div className="mb-6 overflow-x-auto">
        <Tabs
          value={view}
          onChange={setView}
          options={[
            { value: "upcoming", label: "Agenda", count: upcoming.length },
            { value: "waiting", label: "Por confirmar", count: waiting.length },
            { value: "past", label: "Pasadas", count: past.length },
          ]}
        />
      </div>

      {view === "upcoming" &&
        (upcoming.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="h-6 w-6" />}
            title="No tienes entrevistas confirmadas"
            description="Abre una postulación y toca Entrevista para proponer horarios."
            action={<ButtonLink href="/postulaciones">Ver postulaciones</ButtonLink>}
          />
        ) : (
          <div className="space-y-7">
            {[...days].map(([day, list]) => (
              <section key={day}>
                <h2 className="font-display mb-2.5 text-[1.125rem]">{day}</h2>
                <ul className="space-y-2">
                  {list.map((a) => (
                    <Row key={a.id} application={a}>
                      <JoinLink interview={a.interview} />
                      <Button size="sm" variant="secondary" onClick={() => downloadIcs(a)}>
                        <CalendarCheck className="h-3.5 w-3.5" /> Calendario
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(a)}>
                        Reprogramar
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => cancel(a)}>
                        Cancelar
                      </Button>
                    </Row>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ))}

      {view === "waiting" &&
        (waiting.length === 0 ? (
          <EmptyState
            title="Nada por confirmar"
            description="Aquí verás a quienes aún no eligen horario o no pudieron en los que propusiste."
          />
        ) : (
          <ul className="space-y-2">
            {waiting.map((a) => (
              <Row key={a.id} application={a}>
                <Button size="sm" onClick={() => setEditing(a)}>
                  {a.interview.status === "declined" ? "Proponer otros" : "Cambiar horarios"}
                </Button>
                {a.interview.status === "proposed" && (
                  <Button size="sm" variant="ghost" onClick={() => cancel(a)}>
                    Cancelar
                  </Button>
                )}
              </Row>
            ))}
          </ul>
        ))}

      {view === "past" &&
        (past.length === 0 ? (
          <EmptyState title="Aún no hay entrevistas pasadas" />
        ) : (
          <ul className="space-y-2">
            {past.map((a) => (
              <Row key={a.id} application={a}>
                <ButtonLink size="sm" variant="secondary" href={`/candidatos/${a.student_id}`}>
                  Decidir
                </ButtonLink>
              </Row>
            ))}
          </ul>
        ))}

      {editing && (
        <InterviewDialog
          application={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            replace(updated);
            setEditing(null);
            setView("waiting");
          }}
        />
      )}
    </>
  );
}

function JoinLink({ interview }: { interview: Interview }) {
  if (interview.mode !== "video" || !/^https?:\/\//i.test(interview.place ?? "")) return null;
  return (
    <a
      href={interview.place!}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-brand px-3 text-[0.8125rem] font-medium text-white hover:bg-brand-hover"
    >
      <Video className="h-3.5 w-3.5" /> Entrar
    </a>
  );
}

function Row({ application, children }: { application: Scheduled; children: ReactNode }) {
  const { interview } = application;
  const name = fullName(application.student);
  const Icon = ICONS[interview.mode];
  return (
    <li>
      <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
        {interview.starts_at && (
          <div className="w-24 shrink-0">
            <p className="tabular font-mono text-[1rem] font-semibold">
              {hourLabel(interview.starts_at)}
            </p>
            <p className="text-[0.75rem] text-subtle">{interview.duration_minutes} min</p>
          </div>
        )}
        <Avatar name={name} photo={application.student?.profile_image_base64} size={40} />
        <div className="min-w-48 flex-1">
          <Link
            href={`/candidatos/${application.student_id}`}
            className="font-medium hover:underline"
          >
            {name}
          </Link>
          <p className="text-[0.8125rem] text-muted">{application.publication?.title}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[0.75rem] text-subtle">
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="min-w-0 break-words [overflow-wrap:anywhere]">
              {MODES[interview.mode].label}
              {interview.place && ` · ${interview.place}`}
            </span>
          </p>
          {interview.status === "proposed" && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Pill tone="warn">Esperando respuesta</Pill>
              {interview.slots.map((slot) => (
                <Pill key={slot}>{slotLabel(slot)}</Pill>
              ))}
            </div>
          )}
          {interview.status === "declined" && (
            <div className="mt-2">
              <Pill tone="warn">No puede en ese horario</Pill>
              {interview.reply && (
                <p className="mt-1.5 text-[0.8125rem] text-muted">«{interview.reply}»</p>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">{children}</div>
      </Card>
    </li>
  );
}
