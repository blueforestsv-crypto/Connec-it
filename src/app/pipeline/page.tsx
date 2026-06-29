import Link from "next/link";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";

const pipelineStages = [
  {
    title: "Nuevos",
    count: "4",
    description: "Perfiles recién postulados",
    candidates: [
      {
        name: "Valeria Cruz",
        role: "Pasantía en Desarrollo Frontend",
        career: "Desarrollo de Software",
        match: "94%",
        status: "Nuevo",
        href: "/candidatos/valeria-cruz",
      },
      {
        name: "Ana Martínez",
        role: "Pasantía en Desarrollo Frontend",
        career: "Ingeniería en Sistemas",
        match: "81%",
        status: "Nuevo",
        href: "/candidatos/valeria-cruz",
      },
    ],
  },
  {
    title: "Revisión",
    count: "3",
    description: "Pendientes de evaluación",
    candidates: [
      {
        name: "Mario Escobar",
        role: "Diseñador UX/UI Junior",
        career: "Diseño UX/UI",
        match: "89%",
        status: "Revisado",
        href: "/candidatos/mario-escobar",
      },
      {
        name: "Carlos López",
        role: "Diseñador UX/UI Junior",
        career: "Diseño Gráfico",
        match: "64%",
        status: "Revisado",
        href: "/candidatos/mario-escobar",
      },
    ],
  },
  {
    title: "Contactados",
    count: "2",
    description: "Candidatos en conversación",
    candidates: [
      {
        name: "Gabriela Flores",
        role: "Apoyo en Marketing Digital",
        career: "Marketing Digital",
        match: "83%",
        status: "Contactado",
        href: "/candidatos/gabriela-flores",
      },
    ],
  },
  {
    title: "Entrevista",
    count: "2",
    description: "Entrevistas programadas",
    candidates: [
      {
        name: "Daniel Rivera",
        role: "Pasantía en Desarrollo Frontend",
        career: "Desarrollo de Software",
        match: "78%",
        status: "Entrevista",
        href: "/candidatos/valeria-cruz",
      },
    ],
  },
  {
    title: "Seleccionados",
    count: "1",
    description: "Perfiles finalistas",
    candidates: [
      {
        name: "Sofía Hernández",
        role: "Apoyo en Marketing Digital",
        career: "Comunicaciones",
        match: "91%",
        status: "Seleccionado",
        href: "/candidatos/gabriela-flores",
      },
    ],
  },
];

export default function PipelinePage() {
  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-400">
            Flujo de reclutamiento
          </p>
          <h1 className="mt-2 text-3xl font-bold">Pipeline RRHH</h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Visualiza el avance de los candidatos dentro del proceso de
            selección, desde nueva postulación hasta selección final.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/postulaciones"
            className="rounded-xl bg-white/10 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-white/15"
          >
            Ver postulaciones
          </Link>

          <button className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
            Crear etapa
          </button>
        </div>
      </header>

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="En proceso" value="12" detail="Candidatos activos" />
        <StatCard title="Contactados" value="4" detail="Esta semana" />
        <StatCard title="Entrevistas" value="2" detail="Programadas" />
        <StatCard title="Finalistas" value="1" detail="Listo para decisión" />
      </section>

      <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
          <input
            placeholder="Buscar candidato o vacante"
            className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
          />

          <select className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none">
            <option>Todas las vacantes</option>
            <option>Pasantía en Desarrollo Frontend</option>
            <option>Diseñador UX/UI Junior</option>
            <option>Apoyo en Marketing Digital</option>
          </select>

          <select className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none">
            <option>Ordenar por match</option>
            <option>Más recientes</option>
            <option>Más avanzados</option>
            <option>Mayor coincidencia</option>
          </select>
        </div>
      </section>

      <section className="overflow-x-auto pb-4">
        <div className="grid min-w-[1100px] grid-cols-5 gap-4">
          {pipelineStages.map((stage) => (
            <div
              key={stage.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
            >
              <div className="mb-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-bold">{stage.title}</h2>

                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                    {stage.count}
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  {stage.description}
                </p>
              </div>

              <div className="space-y-3">
                {stage.candidates.map((candidate) => (
                  <article
                    key={`${stage.title}-${candidate.name}`}
                    className="rounded-xl border border-white/10 bg-slate-900 p-4"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white">
                        {candidate.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </div>

                      <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-xs font-bold text-emerald-400">
                        {candidate.match}
                      </span>
                    </div>

                    <Link
                      href={candidate.href}
                      className="font-bold hover:text-emerald-300"
                    >
                      {candidate.name}
                    </Link>

                    <p className="mt-1 text-xs text-slate-400">
                      {candidate.career}
                    </p>

                    <p className="mt-3 rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300">
                      {candidate.role}
                    </p>

                    <div className="mt-4 flex gap-2">
                      <Link
                        href={candidate.href}
                        className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-center text-xs font-bold text-white transition hover:bg-white/15"
                      >
                        Perfil
                      </Link>

                      <button className="flex-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-400">
                        Avanzar
                      </button>
                    </div>
                  </article>
                ))}

                <button className="w-full rounded-xl border border-dashed border-white/10 px-4 py-3 text-sm font-bold text-slate-500 transition hover:border-emerald-500/40 hover:text-emerald-400">
                  + Agregar candidato
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}