"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { CalendarPlus, FileText, MessageSquare, X } from "lucide-react";

import { InterviewDialog } from "@/components/InterviewDialog";
import { Avatar, Button, Pill, Table, Td, Textarea, Th, cx } from "@/components/ui";
import { apiPatch, apiPost, apiUrl } from "@/lib/api";
import {
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_STYLES,
  fullName,
  shortDate,
  timeAgo,
} from "@/lib/format";
import { slotLabel } from "@/lib/interviews";
import type { Application, ApplicationStatus } from "@/lib/types";

/** Abre el CV de una persona (enlace temporal que da el servidor). */
export async function openCv(userId: string) {
  // La pestaña se abre antes de esperar al servidor para que el navegador
  // no la bloquee como ventana emergente.
  const tab = window.open("", "_blank");
  try {
    const link = await apiPost<{ path: string }>(`/profiles/${userId}/cv-link`, {});
    if (tab) tab.location.href = apiUrl(link.path);
  } catch (e) {
    tab?.close();
    alert(e instanceof Error ? e.message : "No se pudo abrir el CV.");
  }
}

/** Etapa como insignia que se puede cambiar. */
export function StatusSelect({
  value,
  onChange,
  disabled,
}: {
  value: ApplicationStatus;
  onChange: (status: ApplicationStatus) => void;
  disabled?: boolean;
}) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as ApplicationStatus)}
      aria-label="Etapa"
      className={cx(
        "cursor-pointer rounded-full border-0 py-0.5 pl-2.5 pr-6 text-[0.75rem] font-medium outline-none focus:ring-2 focus:ring-brand/20",
        STATUS_STYLES[value].badge
      )}
    >
      {STATUS_ORDER.map((status) => (
        <option key={status} value={status}>
          {STATUS_LABELS[status]}
        </option>
      ))}
    </select>
  );
}

/** Cambia el estado en el servidor y devuelve la postulación actualizada. */
export async function updateStatus(
  application: Application,
  status: ApplicationStatus
): Promise<Application> {
  const saved = await apiPatch<Application>(`/applications/${application.id}`, { status });
  return {
    ...application,
    status,
    responded_at: saved.responded_at,
    interview: saved.interview,
  };
}

/** Compatibilidad y plazo para responder. */
function ApplicationMarks({ application }: { application: Application }) {
  const { match_percent: match, respond_by: deadline, responded_at: answered } = application;
  // La hora se fija al montar: el plazo se mide en días.
  const [now] = useState(() => Date.now());
  const interview = application.interview;
  const interviewLabel =
    interview?.status === "confirmed" && interview.starts_at
      ? `Entrevista: ${slotLabel(interview.starts_at)}`
      : interview?.status === "proposed"
        ? "Entrevista por confirmar"
        : interview?.status === "declined"
          ? "No puede en ese horario"
          : null;
  if (match == null && !deadline && !interviewLabel) return null;
  return (
    <div className="mt-1 flex flex-wrap gap-1.5">
      {interviewLabel && (
        <Pill tone={interview?.status === "confirmed" ? "go" : "warn"}>{interviewLabel}</Pill>
      )}
      {match != null && <Pill tone={match >= 70 ? "go" : "brand"}>{match}% compatible</Pill>}
      {deadline &&
        (answered ? (
          <Pill tone="go">Respondida</Pill>
        ) : new Date(deadline).getTime() < now ? (
          <Pill tone="warn">Plazo vencido</Pill>
        ) : (
          <Pill>Responde antes del {shortDate(deadline)}</Pill>
        ))}
    </div>
  );
}

function studyLine(application: Application) {
  const snapshot = application.profile_snapshot ?? {};
  return [snapshot.career, snapshot.university]
    .filter((v): v is string => typeof v === "string" && v.length > 0)
    .join(" · ");
}

export function ApplicantList({
  applications,
  onChange,
  showOffer = true,
}: {
  applications: Application[];
  onChange: (updated: Application) => void;
  showOffer?: boolean;
}) {
  const [contacting, setContacting] = useState<Application | null>(null);
  const [scheduling, setScheduling] = useState<Application | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function changeStatus(application: Application, status: ApplicationStatus) {
    try {
      setBusy(application.id);
      setError("");
      onChange(await updateStatus(application, status));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la etapa.");
    } finally {
      setBusy(null);
    }
  }

  const columns = showOffer ? 5 : 4;

  return (
    <>
      {error && <p className="mb-3 text-[0.8125rem] text-danger">{error}</p>}

      {/* Pantallas angostas: una tarjeta por persona (sin deslizar de lado). */}
      <ul className="space-y-2 xl:hidden">
        {applications.map((application) => {
          const name = fullName(application.student);
          const open = expanded === application.id;
          return (
            <li
              key={application.id}
              className="rounded-lg border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(11,26,51,0.04)]"
            >
              <div className="flex items-start gap-3">
                <Avatar name={name} photo={application.student?.profile_image_base64} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/candidatos/${application.student_id}`}
                    className="font-medium hover:underline"
                  >
                    {name}
                  </Link>
                  <p className="truncate text-[0.75rem] text-subtle">
                    {studyLine(application) || "Estudiante"}
                  </p>
                  {showOffer && application.publication && (
                    <Link
                      href={`/vacantes/${application.publication_id}`}
                      className="mt-0.5 block truncate text-[0.8125rem] text-muted hover:text-brand"
                    >
                      {application.publication.title}
                    </Link>
                  )}
                  <ApplicationMarks application={application} />
                </div>
                <span className="shrink-0 whitespace-nowrap font-mono text-[0.6875rem] text-subtle">
                  {timeAgo(application.created_at)}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusSelect
                  value={application.status}
                  onChange={(status) => changeStatus(application, status)}
                  disabled={busy === application.id}
                />
                <div className="ml-auto flex flex-wrap justify-end gap-1.5">
                  {application.status !== "rejected" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setScheduling(application)}
                    >
                      <CalendarPlus className="h-3.5 w-3.5" /> Entrevista
                    </Button>
                  )}
                  {application.cv_url && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openCv(application.student_id)}
                    >
                      <FileText className="h-3.5 w-3.5" /> CV
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => setContacting(application)}>
                    <MessageSquare className="h-3.5 w-3.5" /> Escribir
                  </Button>
                </div>
              </div>
              {application.cover_message && (
                <div className="mt-3 border-t border-line pt-2">
                  <button
                    onClick={() => setExpanded(open ? null : application.id)}
                    className="text-[0.8125rem] text-brand hover:underline"
                  >
                    {open ? "Ocultar carta" : "Ver carta de presentación"}
                  </button>
                  {open && (
                    <p className="mt-2 whitespace-pre-line text-[0.875rem] leading-6 text-muted">
                      {application.cover_message}
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Pantallas anchas: tabla. */}
      <div className="hidden xl:block">
      <Table>
        <thead>
          <tr>
            <Th>Candidato</Th>
            {showOffer && <Th>Vacante</Th>}
            <Th>Etapa</Th>
            <Th>Fecha</Th>
            <Th className="text-right" />
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => {
            const name = fullName(application.student);
            const study = studyLine(application);
            const open = expanded === application.id;
            return (
              <Fragment key={application.id}>
                <tr className="group hover:bg-canvas/70">
                  <Td>
                    <div className="flex items-center gap-3">
                      <Avatar name={name} photo={application.student?.profile_image_base64} />
                      <div className="min-w-0">
                        <Link
                          href={`/candidatos/${application.student_id}`}
                          className="font-medium hover:underline"
                        >
                          {name}
                        </Link>
                        <p className="truncate text-[0.75rem] text-subtle">
                          {study || "Estudiante"}
                          {application.cover_message && (
                            <button
                              onClick={() => setExpanded(open ? null : application.id)}
                              className="ml-2 text-brand hover:underline"
                            >
                              {open ? "Ocultar carta" : "Ver carta"}
                            </button>
                          )}
                        </p>
                        <ApplicationMarks application={application} />
                      </div>
                    </div>
                  </Td>
                  {showOffer && (
                    <Td className="max-w-[12.5rem]">
                      <Link
                        href={`/vacantes/${application.publication_id}`}
                        className="block truncate text-muted hover:text-ink hover:underline"
                      >
                        {application.publication?.title}
                      </Link>
                    </Td>
                  )}
                  <Td>
                    <StatusSelect
                      value={application.status}
                      onChange={(status) => changeStatus(application, status)}
                      disabled={busy === application.id}
                    />
                  </Td>
                  <Td className="whitespace-nowrap text-[0.8125rem] text-muted">
                    {timeAgo(application.created_at)}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-1.5">
                      {application.status !== "rejected" && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setScheduling(application)}
                        >
                          <CalendarPlus className="h-3.5 w-3.5" /> Entrevista
                        </Button>
                      )}
                      {application.cv_url && (
                        <Button
                          size="sm"
                          variant="secondary"
                          title="Ver CV"
                          onClick={() => openCv(application.student_id)}
                        >
                          <FileText className="h-3.5 w-3.5" /> CV
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setContacting(application)}
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Escribir
                      </Button>
                    </div>
                  </Td>
                </tr>
                {open && (
                  <tr>
                    <td colSpan={columns} className="border-b border-line bg-canvas/70 px-4 py-4">
                      <p className="max-w-3xl whitespace-pre-line pl-12 text-[0.875rem] leading-6 text-muted">
                        <span className="font-display text-[1.125rem] text-ink">“</span>
                        {application.cover_message}
                      </p>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </Table>
      </div>
      {scheduling && (
        <InterviewDialog
          application={scheduling}
          onClose={() => setScheduling(null)}
          onSaved={(updated) => {
            onChange(updated);
            setScheduling(null);
          }}
        />
      )}
      {contacting && (
        <ContactDialog
          application={contacting}
          onClose={() => setContacting(null)}
          onSent={(updated) => {
            onChange(updated);
            setContacting(null);
          }}
        />
      )}
    </>
  );
}

function ContactDialog({
  application,
  onClose,
  onSent,
}: {
  application: Application;
  onClose: () => void;
  onSent: (updated: Application) => void;
}) {
  const firstName = application.student?.first_name ?? "";
  const offer = application.publication?.title ?? "nuestra vacante";
  const [message, setMessage] = useState(
    `Hola ${firstName}, gracias por postularte a ${offer}. Nos gustaría conversar contigo sobre tu perfil. ¿Qué disponibilidad tienes esta semana?`
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    try {
      setSending(true);
      setError("");
      await apiPost(`/applications/${application.id}/contact`, {
        content: message.trim(),
      });
      // El servidor la pasa a "contactado" solo si estaba en nueva o revisada.
      onSent({
        ...application,
        status: ["new", "reviewed"].includes(application.status)
          ? "contacted"
          : application.status,
        responded_at: application.responded_at ?? new Date().toISOString(),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar el mensaje.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 sm:items-center">
      <div className="w-full max-w-lg rounded-lg border border-line bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-[1.5rem] leading-tight">
              Escribir a {fullName(application.student)}
            </h2>
            <p className="mt-0.5 text-[0.8125rem] text-muted">
              Le llega a su chat de Connect Do.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded p-1 text-muted hover:bg-sunken"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={2000}
            rows={6}
          />
          <p className="mt-2 text-[0.75rem] text-subtle">
            Para una entrevista usa el botón Entrevista: así elige su horario.
          </p>
          {error && <p className="mt-2 text-[0.8125rem] text-danger">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={sending} disabled={!message.trim()} onClick={send}>
            Enviar mensaje
          </Button>
        </div>
      </div>
    </div>
  );
}
