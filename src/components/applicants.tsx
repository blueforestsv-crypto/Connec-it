"use client";

import Link from "next/link";
import { useState } from "react";
import { FileText, MessageSquare, X } from "lucide-react";

import { Avatar, Button, Card, Pill, Textarea, cx } from "@/components/ui";
import { apiPatch, apiPost, apiUrl } from "@/lib/api";
import { STATUS_LABELS, STATUS_ORDER, STATUS_STYLES, fullName, timeAgo } from "@/lib/format";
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
      className={cx(
        "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ring-1 outline-none",
        STATUS_STYLES[value]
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
  await apiPatch(`/applications/${application.id}`, { status });
  return { ...application, status };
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
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function changeStatus(application: Application, status: ApplicationStatus) {
    try {
      setBusy(application.id);
      setError("");
      onChange(await updateStatus(application, status));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar el estado.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {error && <p className="mb-3 text-sm text-rose-300">{error}</p>}
      <div className="grid gap-3">
        {applications.map((application) => (
          <ApplicantCard
            key={application.id}
            application={application}
            showOffer={showOffer}
            busy={busy === application.id}
            onStatus={(status) => changeStatus(application, status)}
            onContact={() => setContacting(application)}
          />
        ))}
      </div>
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

function ApplicantCard({
  application,
  showOffer,
  busy,
  onStatus,
  onContact,
}: {
  application: Application;
  showOffer: boolean;
  busy: boolean;
  onStatus: (status: ApplicationStatus) => void;
  onContact: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const name = fullName(application.student);
  const snapshot = application.profile_snapshot ?? {};
  const career = typeof snapshot.career === "string" ? snapshot.career : null;
  const university = typeof snapshot.university === "string" ? snapshot.university : null;

  return (
    <Card className="transition hover:border-white/20">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <Link
          href={`/candidatos/${application.student_id}`}
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          <Avatar name={name} photo={application.student?.profile_image_base64} />
          <div className="min-w-0">
            <p className="truncate font-semibold hover:underline">{name}</p>
            <p className="truncate text-sm text-slate-400">
              {[career, university].filter(Boolean).join(" · ") || "Estudiante"}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {showOffer && application.publication && (
                <>
                  {application.publication.title} ·{" "}
                </>
              )}
              Se postuló {timeAgo(application.created_at)}
            </p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <StatusSelect value={application.status} onChange={onStatus} disabled={busy} />
          {application.cv_url && (
            <Button variant="secondary" onClick={() => openCv(application.student_id)}>
              <FileText className="h-4 w-4" /> CV
            </Button>
          )}
          <Button variant="secondary" onClick={onContact}>
            <MessageSquare className="h-4 w-4" />
            {application.status === "contacted" ? "Escribir de nuevo" : "Contactar"}
          </Button>
        </div>
      </div>

      {application.cover_message && (
        <div className="mt-4 border-t border-white/5 pt-3">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-xs font-semibold text-emerald-400 hover:underline"
          >
            {expanded ? "Ocultar presentación" : "Ver mensaje de presentación"}
          </button>
          {expanded && (
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-300">
              {application.cover_message}
            </p>
          )}
        </div>
      )}
    </Card>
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
      // El servidor la marca como "contactado" (si estaba antes en el proceso).
      onSent({
        ...application,
        status: ["new", "reviewed"].includes(application.status)
          ? "contacted"
          : application.status,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar el mensaje.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              Escribir a {fullName(application.student)}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Le llega como mensaje en su chat de Connect Do.
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={2000}
            rows={5}
          />
        </div>
        {error && <p className="mt-2 text-sm text-rose-300">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button loading={sending} disabled={!message.trim()} onClick={send}>
            Enviar mensaje
          </Button>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          <Pill>Consejo</Pill> Sé claro con los siguientes pasos: fecha, hora y
          modalidad de la entrevista.
        </p>
      </div>
    </div>
  );
}
