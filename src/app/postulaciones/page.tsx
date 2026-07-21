"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { StatCard } from "@/components/dashboard/StatCard";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiGet, apiPost } from "@/lib/api";

type Application = {
  id: string;
  publication_id: string;
  student_id: string;
  company_id: string;
  status: string;
  profile_snapshot: {
    email?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    university?: string;
    academic_level?: string;
    career?: string;
    academic_cycle?: string;
    bio?: string;
    portfolio_url?: string;
    cv_url?: string;
  } | null;
  cv_url: string | null;
  cover_message: string | null;
  created_at: string;
  publication: {
    id: string;
    title: string;
    type: string;
    location: string | null;
    modality: string | null;
  } | null;
};

const statusLabels: Record<string, string> = {
  new: "Nuevo",
  reviewed: "Revisado",
  contacted: "Contactado",
  interview: "Entrevista",
  selected: "Seleccionado",
  rejected: "Descartado",
};

export default function PostulacionesPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [contactingId, setContactingId] = useState<string | null>(null);

  async function loadApplications() {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await apiGet<Application[]>("/applications/received");
      setApplications(data);
    } catch (error) {
      setErrorMessage(
        "No se pudieron cargar las postulaciones. Inicia sesión nuevamente o revisa que el backend esté encendido."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleContact(application: Application) {
    try {
      setContactingId(application.id);
      setSuccessMessage("");
      setErrorMessage("");

      const firstName = application.profile_snapshot?.first_name ?? "Hola";
      const publicationTitle =
        application.publication?.title ?? "la oportunidad a la que aplicaste";

      const message = `Hola ${firstName}, gracias por aplicar a ${publicationTitle}. Nos gustaría conversar contigo sobre tu perfil.`;

      await apiPost(`/applications/${application.id}/contact`, {
        content: message,
      });

      setSuccessMessage("Mensaje enviado correctamente al estudiante.");

      await loadApplications();
    } catch (error) {
      setErrorMessage(
        "No se pudo contactar al estudiante. Revisa que Render tenga actualizado el endpoint /applications/{id}/contact."
      );
    } finally {
      setContactingId(null);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  const newCount = applications.filter((item) => item.status === "new").length;
  const reviewedCount = applications.filter(
    (item) => item.status === "reviewed"
  ).length;
  const contactedCount = applications.filter(
    (item) => item.status === "contacted"
  ).length;
  const interviewCount = applications.filter(
    (item) => item.status === "interview"
  ).length;

  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-400">
            Seguimiento de procesos
          </p>

          <h1 className="mt-2 text-3xl font-bold">Postulaciones</h1>

          <p className="mt-2 max-w-2xl text-slate-400">
            Revisa candidatos que aplicaron a tus oportunidades y avanza cada
            perfil dentro del flujo de RRHH.
          </p>
        </div>

        <button
          type="button"
          onClick={loadApplications}
          className="rounded-xl bg-emerald-500 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-emerald-400"
        >
          Actualizar
        </button>
      </header>

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Nuevas"
          value={String(newCount)}
          detail="Pendientes de revisión"
        />
        <StatCard
          title="Revisadas"
          value={String(reviewedCount)}
          detail="Perfiles evaluados"
        />
        <StatCard
          title="Contactadas"
          value={String(contactedCount)}
          detail="En conversación"
        />
        <StatCard
          title="Entrevistas"
          value={String(interviewCount)}
          detail="Programadas"
        />
      </section>

      {successMessage && (
        <div className="mb-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">
          <p className="font-bold text-emerald-300">{successMessage}</p>
        </div>
      )}

      {isLoading && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <p className="font-bold text-white">Cargando postulaciones...</p>
          <p className="mt-2 text-sm text-slate-400">
            Consultando datos reales del backend.
          </p>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
          <p className="font-bold text-red-300">{errorMessage}</p>
        </div>
      )}

      {!isLoading && !errorMessage && applications.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <p className="text-xl font-bold text-white">
            Aún no hay postulaciones recibidas
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Cuando un estudiante aplique desde la app, aparecerá aquí.
          </p>
        </div>
      )}

      {!isLoading && !errorMessage && applications.length > 0 && (
        <section className="space-y-4">
          {applications.map((application) => {
            const profile = application.profile_snapshot;
            const firstName = profile?.first_name ?? "Sin";
            const lastName = profile?.last_name ?? "nombre";
            const fullName = `${firstName} ${lastName}`.trim();
            const statusLabel =
              statusLabels[application.status] ?? application.status;

            return (
              <article
                key={application.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-lg font-bold text-white">
                      {fullName
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-lg font-bold">{fullName}</p>
                        <StatusBadge status={application.status} />
                      </div>

                      <p className="mt-1 text-sm text-slate-400">
                        {profile?.career ?? "Carrera no registrada"} ·{" "}
                        {profile?.university ?? "Universidad no registrada"}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Aplicó a{" "}
                        <span className="text-emerald-400">
                          {application.publication?.title ??
                            "Publicación no disponible"}
                        </span>
                      </p>

                      {application.cover_message && (
                        <p className="mt-3 max-w-2xl rounded-xl bg-slate-900 px-4 py-3 text-sm text-slate-300">
                          {application.cover_message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <div className="rounded-xl bg-emerald-500/15 px-4 py-2 text-center">
                      <p className="text-xs text-emerald-300">Estado</p>
                      <p className="text-sm font-bold text-emerald-400">
                        {statusLabel}
                      </p>
                    </div>

                    <Link
                      href="/pipeline"
                      className="rounded-xl bg-white/10 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-white/15"
                    >
                      Ver pipeline
                    </Link>

                    <button className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
                      Mover etapa
                    </button>

                    <button
                      type="button"
                      onClick={() => handleContact(application)}
                      disabled={contactingId === application.id}
                      className="rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {contactingId === application.id
                        ? "Enviando..."
                        : application.status === "contacted"
                          ? "Contactar de nuevo"
                          : "Contactar"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </DashboardLayout>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    new: "bg-blue-500/15 text-blue-300",
    reviewed: "bg-purple-500/15 text-purple-300",
    contacted: "bg-emerald-500/15 text-emerald-300",
    interview: "bg-orange-500/15 text-orange-300",
    selected: "bg-green-500/15 text-green-300",
    rejected: "bg-red-500/15 text-red-300",
  };

  const label = statusLabels[status] ?? status;

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${
        styles[status] ?? "bg-white/10 text-slate-300"
      }`}
    >
      {label}
    </span>
  );
}