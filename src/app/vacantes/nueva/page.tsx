"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiPost } from "@/lib/api";

type PublicationResponse = {
  id: string;
  title: string;
  description: string;
  type: string;
  location: string | null;
  modality: string | null;
  visibility: string;
};

const opportunityTypes = [
  {
    value: "job",
    label: "Empleo",
  },
  {
    value: "internship",
    label: "Pasantía",
  },
  {
    value: "social_service",
    label: "Servicio social",
  },
  {
    value: "freelance",
    label: "Freelance",
  },
];

const modalities = [
  {
    value: "onsite",
    label: "Presencial",
  },
  {
    value: "remote",
    label: "Remoto",
  },
  {
    value: "hybrid",
    label: "Híbrido",
  },
];

export default function NuevaVacantePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [type, setType] = useState("internship");
  const [modality, setModality] = useState("hybrid");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const [requirements, setRequirements] = useState("");
  const [benefits, setBenefits] = useState("");
  const [skills, setSkills] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleCreatePublication() {
    try {
      setIsLoading(true);
      setSuccessMessage("");
      setErrorMessage("");

      const cleanDescription = `
${description}

Requisitos:
${requirements || "No especificados."}

Habilidades deseadas:
${skills || "No especificadas."}

Beneficios:
${benefits || "No especificados."}
      `.trim();

      const createdPublication = await apiPost<PublicationResponse>(
        "/publications",
        {
          type,
          title,
          description: cleanDescription,
          location: location || null,
          modality,
          visibility: "public",
          image_url: null,
          media_items: [],
        }
      );

      setSuccessMessage(
        `Vacante publicada correctamente: ${createdPublication.title}`
      );

      setTimeout(() => {
        router.push("/vacantes");
      }, 1000);
    } catch (error) {
      setErrorMessage(
        "No se pudo publicar la vacante. Revisa que el backend esté encendido y que hayas iniciado sesión."
      );
    } finally {
      setIsLoading(false);
    }
  }

  const isFormValid =
    title.trim().length >= 3 && description.trim().length >= 10;

  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-400">
            Nueva oportunidad
          </p>

          <h1 className="mt-2 text-3xl font-bold">Publicar vacante</h1>

          <p className="mt-2 max-w-2xl text-slate-400">
            Crea una oportunidad para que estudiantes y jóvenes profesionales
            puedan verla desde Connect Do y aplicar directamente.
          </p>
        </div>

        <Link
          href="/vacantes"
          className="rounded-xl border border-white/10 px-5 py-3 text-center text-sm font-bold text-slate-300 transition hover:bg-white/10"
        >
          Volver a vacantes
        </Link>
      </header>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <div className="grid gap-5">
            <div>
              <label className="text-sm font-bold text-slate-300">
                Título de la vacante
              </label>

              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ej. Pasantía de Diseño UX/UI"
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label className="text-sm font-bold text-slate-300">
                  Tipo
                </label>

                <select
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                >
                  {opportunityTypes.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-300">
                  Modalidad
                </label>

                <select
                  value={modality}
                  onChange={(event) => setModality(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition focus:border-emerald-500"
                >
                  {modalities.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-300">
                  Ubicación
                </label>

                <input
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="San Salvador"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-bold text-slate-300">
                Descripción general
              </label>

              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe la oportunidad, el área de trabajo, responsabilidades y perfil esperado."
                rows={6}
                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-sm font-bold text-slate-300">
                Requisitos
              </label>

              <textarea
                value={requirements}
                onChange={(event) => setRequirements(event.target.value)}
                placeholder="Ej. Estudiante de últimos ciclos, manejo básico de Figma, buena comunicación."
                rows={4}
                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-sm font-bold text-slate-300">
                Habilidades deseadas
              </label>

              <textarea
                value={skills}
                onChange={(event) => setSkills(event.target.value)}
                placeholder="Ej. UX Research, UI Design, comunicación, trabajo en equipo."
                rows={3}
                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-sm font-bold text-slate-300">
                Beneficios
              </label>

              <textarea
                value={benefits}
                onChange={(event) => setBenefits(event.target.value)}
                placeholder="Ej. Horario flexible, modalidad híbrida, carta de recomendación, aprendizaje con equipo senior."
                rows={3}
                className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
              />
            </div>

            {successMessage && (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <p className="text-sm font-bold text-emerald-300">
                  {successMessage}
                </p>
              </div>
            )}

            {errorMessage && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4">
                <p className="text-sm font-bold text-red-300">
                  {errorMessage}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-3 md:flex-row">
              <button
                type="button"
                onClick={handleCreatePublication}
                disabled={!isFormValid || isLoading}
                className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Publicando..." : "Publicar vacante"}
              </button>

              <Link
                href="/vacantes"
                className="rounded-xl border border-white/10 px-5 py-3 text-center text-sm font-bold text-slate-300 transition hover:bg-white/10"
              >
                Cancelar
              </Link>
            </div>
          </div>
        </div>

        <aside className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
          <p className="text-sm font-bold text-emerald-400">Vista previa</p>

          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                {opportunityTypes.find((item) => item.value === type)?.label}
              </span>

              <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-bold text-blue-300">
                {modalities.find((item) => item.value === modality)?.label}
              </span>
            </div>

            <h2 className="mt-4 text-xl font-black">
              {title || "Título de la oportunidad"}
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              {location || "Ubicación no especificada"}
            </p>

            <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-300">
              {description ||
                "Aquí aparecerá la descripción general de la vacante."}
            </p>

            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-sm font-bold text-white">Requisitos</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-400">
                {requirements || "No especificados."}
              </p>
            </div>

            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-sm font-bold text-white">
                Habilidades deseadas
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-400">
                {skills || "No especificadas."}
              </p>
            </div>

            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-sm font-bold text-white">Beneficios</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-400">
                {benefits || "No especificados."}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
            <p className="text-sm font-bold text-emerald-300">
              Esta publicación será visible en Connect Do.
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-300">
              Cuando un estudiante aplique, su perfil llegará a la sección de
              postulaciones del panel.
            </p>
          </div>
        </aside>
      </section>
    </DashboardLayout>
  );
}