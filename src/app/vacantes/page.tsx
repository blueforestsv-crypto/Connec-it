"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { apiGet } from "@/lib/api";

type Publication = {
  id: string;
  author_id: string;
  type: string;
  title: string;
  description: string;
  location: string | null;
  modality: string | null;
  visibility: string;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

const typeLabels: Record<string, string> = {
  general: "General",
  internship: "Pasantía",
  job: "Empleo",
  social_service: "Servicio social",
  freelance: "Freelance",
  announcement: "Anuncio",
};

const modalityLabels: Record<string, string> = {
  remote: "Remoto",
  onsite: "Presencial",
  hybrid: "Híbrido",
};

export default function VacantesPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadPublications() {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await apiGet<Publication[]>("/publications");
      setPublications(data);
    } catch (error) {
      setErrorMessage(
        "No se pudieron cargar las vacantes. Revisa que el backend esté encendido y que hayas iniciado sesión."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPublications();
  }, []);

  const opportunityPublications = publications.filter((publication) =>
    ["job", "internship", "social_service", "freelance"].includes(
      publication.type
    )
  );

  const activeCount = opportunityPublications.filter(
    (publication) => publication.is_active
  ).length;

  const remoteCount = opportunityPublications.filter(
    (publication) => publication.modality === "remote"
  ).length;

  const internshipCount = opportunityPublications.filter(
    (publication) => publication.type === "internship"
  ).length;

  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-400">
            Gestión de oportunidades
          </p>

          <h1 className="mt-2 text-3xl font-bold">Vacantes</h1>

          <p className="mt-2 max-w-2xl text-slate-400">
            Publica oportunidades para que estudiantes y jóvenes profesionales
            puedan verlas desde Connect Do y aplicar.
          </p>
        </div>

        <Link
          href="/vacantes/nueva"
          className="rounded-xl bg-emerald-500 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-emerald-400"
        >
          Nueva vacante
        </Link>
      </header>

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Oportunidades"
          value={String(opportunityPublications.length)}
          detail="Publicaciones tipo vacante"
        />
        <StatCard
          title="Activas"
          value={String(activeCount)}
          detail="Visibles actualmente"
        />
        <StatCard
          title="Remotas"
          value={String(remoteCount)}
          detail="Modalidad remota"
        />
        <StatCard
          title="Pasantías"
          value={String(internshipCount)}
          detail="Para talento joven"
        />
      </section>

      {isLoading && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <p className="font-bold text-white">Cargando vacantes...</p>
          <p className="mt-2 text-sm text-slate-400">
            Consultando publicaciones reales del backend.
          </p>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8">
          <p className="font-bold text-red-300">{errorMessage}</p>
        </div>
      )}

      {!isLoading &&
        !errorMessage &&
        opportunityPublications.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
            <p className="text-xl font-bold text-white">
              Aún no hay vacantes publicadas
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Crea tu primera oportunidad para que aparezca en Connect Do.
            </p>

            <Link
              href="/vacantes/nueva"
              className="mt-5 inline-flex rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-400"
            >
              Crear primera vacante
            </Link>
          </div>
        )}

      {!isLoading &&
        !errorMessage &&
        opportunityPublications.length > 0 && (
          <section className="grid gap-4 xl:grid-cols-2">
            {opportunityPublications.map((publication) => (
              <article
                key={publication.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                        {typeLabels[publication.type] ?? publication.type}
                      </span>

                      {publication.modality && (
                        <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-bold text-blue-300">
                          {modalityLabels[publication.modality] ??
                            publication.modality}
                        </span>
                      )}

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          publication.is_active
                            ? "bg-green-500/15 text-green-300"
                            : "bg-red-500/15 text-red-300"
                        }`}
                      >
                        {publication.is_active ? "Activa" : "Inactiva"}
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-black">
                      {publication.title}
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      {publication.location ?? "Ubicación no especificada"}
                    </p>

                    <p className="mt-4 line-clamp-4 text-sm leading-6 text-slate-300">
                      {publication.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-3">
                    <Link
                      href={`/postulaciones`}
                      className="rounded-xl bg-white/10 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-white/15"
                    >
                      Ver postulaciones
                    </Link>

                    <Link
                      href={`/vacantes/${publication.id}`}
                      className="rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-bold text-slate-300 transition hover:bg-white/10"
                    >
                      Ver detalle
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
    </DashboardLayout>
  );
}