import Link from "next/link";

import { DashboardLayout } from "@/components/layout/DashboardLayout";

const jobs = {
  "pasantia-frontend": {
    title: "Pasantía en Desarrollo Frontend",
    type: "Pasantía",
    modality: "Híbrido",
    status: "Activa",
    location: "San Salvador",
    schedule: "Medio tiempo",
    deadline: "30 de julio de 2026",
    applicants: 24,
    description:
      "Oportunidad para estudiantes interesados en desarrollo frontend, interfaces web y aplicaciones modernas. La persona seleccionada apoyará en la creación de componentes, pruebas de interfaz y mejoras visuales.",
    requirements: [
      "Conocimientos básicos de HTML, CSS y JavaScript",
      "Interés en React o Flutter",
      "Manejo básico de Git/GitHub",
      "Buena comunicación y disposición para aprender",
    ],
    skills: ["JavaScript", "React", "Flutter", "Git", "UI/UX"],
    recommendedCandidates: [
      {
        name: "Valeria Cruz",
        role: "Desarrollo de Software",
        match: "94%",
        href: "/candidatos/valeria-cruz",
      },
      {
        name: "Mario Escobar",
        role: "Diseño UX/UI",
        match: "76%",
        href: "/candidatos/mario-escobar",
      },
    ],
  },
  "disenador-ux-ui-junior": {
    title: "Diseñador UX/UI Junior",
    type: "Primer empleo",
    modality: "Remoto",
    status: "Activa",
    location: "Remoto",
    schedule: "Tiempo completo",
    deadline: "15 de agosto de 2026",
    applicants: 18,
    description:
      "Vacante para perfil creativo con interés en diseño de productos digitales, prototipado, investigación de usuarios y sistemas visuales para aplicaciones web y móviles.",
    requirements: [
      "Dominio básico/intermedio de Figma",
      "Conocimiento de diseño de interfaces",
      "Capacidad para crear prototipos navegables",
      "Portafolio visual o académico",
    ],
    skills: ["Figma", "UX/UI", "Prototipado", "Branding"],
    recommendedCandidates: [
      {
        name: "Mario Escobar",
        role: "Diseño UX/UI",
        match: "89%",
        href: "/candidatos/mario-escobar",
      },
      {
        name: "Valeria Cruz",
        role: "Desarrollo de Software",
        match: "72%",
        href: "/candidatos/valeria-cruz",
      },
    ],
  },
  "marketing-digital": {
    title: "Apoyo en Marketing Digital",
    type: "Horas sociales",
    modality: "Presencial",
    status: "Borrador",
    location: "Santa Tecla",
    schedule: "Flexible",
    deadline: "10 de agosto de 2026",
    applicants: 12,
    description:
      "Oportunidad para apoyar en creación de contenido, planificación de publicaciones, análisis básico de métricas y campañas digitales para marca empleadora.",
    requirements: [
      "Interés en redes sociales y comunicación digital",
      "Conocimiento básico de Canva o herramientas similares",
      "Buena redacción",
      "Disponibilidad para trabajo presencial parcial",
    ],
    skills: ["Marketing Digital", "Copywriting", "Canva", "SEO"],
    recommendedCandidates: [
      {
        name: "Gabriela Flores",
        role: "Marketing Digital",
        match: "83%",
        href: "/candidatos/gabriela-flores",
      },
      {
        name: "Mario Escobar",
        role: "Diseño UX/UI",
        match: "68%",
        href: "/candidatos/mario-escobar",
      },
    ],
  },
};

type JobId = keyof typeof jobs;

type JobDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;

  const job = jobs[id as JobId];

  if (!job) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
          <p className="text-sm font-medium text-red-400">
            Vacante no encontrada
          </p>

          <h1 className="mt-2 text-3xl font-bold">No existe esta vacante</h1>

          <p className="mt-2 text-slate-400">
            La oportunidad solicitada no está disponible en esta demo.
          </p>

          <Link
            href="/vacantes"
            className="mt-6 inline-flex rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-400"
          >
            Volver a vacantes
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <Link
          href="/vacantes"
          className="text-sm font-medium text-emerald-400 hover:text-emerald-300"
        >
          ← Volver a vacantes
        </Link>

        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-400">
                {job.type} · {job.modality}
              </p>

              <h1 className="mt-2 text-3xl font-bold">{job.title}</h1>

              <p className="mt-3 max-w-3xl leading-7 text-slate-400">
                {job.description}
              </p>
            </div>

            <span className="w-fit rounded-full bg-emerald-500/15 px-4 py-2 text-sm font-bold text-emerald-400">
              {job.status}
            </span>
          </div>
        </div>
      </div>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Requisitos</h2>

            <ul className="mt-4 space-y-3">
              {job.requirements.map((requirement) => (
                <li
                  key={requirement}
                  className="rounded-xl bg-slate-900 px-4 py-3 text-sm text-slate-300"
                >
                  {requirement}
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Habilidades requeridas</h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Candidatos recomendados</h2>

            <div className="mt-5 space-y-4">
              {job.recommendedCandidates.map((candidate) => (
                <Link
                  key={candidate.name}
                  href={candidate.href}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900 p-4 transition hover:bg-white/10"
                >
                  <div>
                    <p className="font-bold">{candidate.name}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {candidate.role}
                    </p>
                  </div>

                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-bold text-emerald-400">
                    {candidate.match}
                  </span>
                </Link>
              ))}
            </div>
          </article>
        </div>

        <aside className="space-y-6">
          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Resumen</h2>

            <div className="mt-4 space-y-4 text-sm">
              <InfoRow label="Modalidad" value={job.modality} />
              <InfoRow label="Ubicación" value={job.location} />
              <InfoRow label="Horario" value={job.schedule} />
              <InfoRow label="Fecha límite" value={job.deadline} />
              <InfoRow
                label="Postulantes"
                value={`${job.applicants} candidatos`}
              />
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Acciones</h2>

            <div className="mt-5 space-y-3">
              <Link
                href="/postulaciones"
                className="block w-full rounded-xl bg-emerald-500 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-emerald-400"
              >
                Ver postulaciones
              </Link>

              <button className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15">
                Editar vacante
              </button>

              <button className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15">
                Duplicar vacante
              </button>

              <button className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/10">
                Pausar publicación
              </button>
            </div>
          </article>
        </aside>
      </section>
    </DashboardLayout>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-slate-500">{label}</p>
      <p className="mt-1 font-medium text-slate-200">{value}</p>
    </div>
  );
}