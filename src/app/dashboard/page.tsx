import Link from "next/link";

import { CandidateItem } from "@/components/dashboard/CandidateItem";
import { PipelineColumn } from "@/components/dashboard/PipelineColumn";
import { StatCard } from "@/components/dashboard/StatCard";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

const recentActivity = [
  {
    title: "Valeria Cruz aplicó a una pasantía frontend",
    detail: "Hace 18 minutos",
  },
  {
    title: "Mario Escobar fue movido a revisión",
    detail: "Hace 1 hora",
  },
  {
    title: "Campaña Talento Joven Tech generó 12 postulaciones",
    detail: "Hoy",
  },
  {
    title: "Gabriela Flores respondió un mensaje",
    detail: "Hace 2 días",
  },
];

const quickActions = [
  {
    label: "Ver candidatos",
    href: "/candidatos",
  },
  {
    label: "Crear vacante",
    href: "/vacantes",
  },
  {
    label: "Revisar postulaciones",
    href: "/postulaciones",
  },
  {
    label: "Abrir mensajes",
    href: "/mensajes",
  },
];

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-400">
            Panel ejecutivo
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Bienvenido a Connect It Empresas
          </h1>

          <p className="mt-2 max-w-3xl text-slate-400">
            Gestiona talento joven, vacantes, postulaciones, campañas y procesos
            de selección desde un solo lugar.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/vacantes"
            className="rounded-xl bg-emerald-500 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-emerald-400"
          >
            Nueva vacante
          </Link>

          <Link
            href="/postulaciones"
            className="rounded-xl bg-white/10 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-white/15"
          >
            Ver postulaciones
          </Link>
        </div>
      </header>

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Candidatos" value="248" detail="+18 esta semana" />
        <StatCard title="Vacantes activas" value="12" detail="3 por vencer" />
        <StatCard title="Postulaciones" value="86" detail="+24 recientes" />
        <StatCard title="Match promedio" value="82%" detail="Talento compatible" />
      </section>

      <section className="mb-8 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Resumen del pipeline</h2>
              <p className="mt-1 text-sm text-slate-400">
                Estado actual de los candidatos dentro del proceso de selección.
              </p>
            </div>

            <Link
              href="/pipeline"
              className="rounded-xl bg-white/10 px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-white/15"
            >
              Ver pipeline
            </Link>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <PipelineColumn
              title="Nuevos"
              count="18"
              items={["Valeria Cruz", "Ana Martínez", "Daniel Rivera"]}
            />

            <PipelineColumn
              title="Revisión"
              count="9"
              items={["Mario Escobar", "Carlos López"]}
            />

            <PipelineColumn
              title="Entrevista"
              count="4"
              items={["Gabriela Flores", "Sofía Hernández"]}
            />
          </div>
        </article>

        <article className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6">
          <p className="text-sm font-bold text-emerald-300">
            Recomendación inteligente
          </p>

          <h2 className="mt-3 text-xl font-bold">
            Refuerza la campaña de pasantías frontend
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-300">
            La vacante de desarrollo frontend tiene buen nivel de coincidencia,
            pero puede atraer más postulaciones si se destacan beneficios como
            mentoría, aprendizaje práctico y posibilidad de crecimiento.
          </p>

          <div className="mt-5 rounded-xl bg-slate-950/40 p-4">
            <p className="text-xs text-slate-400">Acción sugerida</p>
            <p className="mt-1 text-sm font-bold text-white">
              Actualizar el texto de la vacante y reforzar difusión en carreras
              de software de ciclos intermedios.
            </p>
          </div>

          <Link
            href="/campanas"
            className="mt-5 inline-flex rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400"
          >
            Ver campañas
          </Link>
        </article>
      </section>

      <section className="mb-8 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Candidatos recomendados</h2>
              <p className="mt-1 text-sm text-slate-400">
                Perfiles con alta coincidencia para tus vacantes activas.
              </p>
            </div>

            <Link
              href="/candidatos"
              className="text-sm font-bold text-emerald-400 hover:text-emerald-300"
            >
              Ver todos
            </Link>
          </div>

          <div className="space-y-4">
            <CandidateItem
              name="Valeria Cruz"
              role="Desarrollo de Software"
              match="94%"
            />

            <CandidateItem
              name="Mario Escobar"
              role="Diseño UX/UI"
              match="89%"
            />

            <CandidateItem
              name="Gabriela Flores"
              role="Marketing Digital"
              match="83%"
            />
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Actividad reciente</h2>
              <p className="mt-1 text-sm text-slate-400">
                Últimos movimientos dentro del panel empresarial.
              </p>
            </div>

            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300">
              En vivo
            </span>
          </div>

          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div
                key={activity.title}
                className="rounded-xl border border-white/10 bg-slate-900 p-4"
              >
                <p className="font-bold">{activity.title}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {activity.detail}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]">
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-xl font-bold">Accesos rápidos</h2>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                {action.label}
              </Link>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Rendimiento de campañas</h2>
              <p className="mt-1 text-sm text-slate-400">
                Resumen de atracción de talento durante los últimos 30 días.
              </p>
            </div>

            <Link
              href="/campanas"
              className="rounded-xl bg-white/10 px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-white/15"
            >
              Ver campañas
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <CampaignMetric label="Alcance" value="5.3k" detail="Personas" />
            <CampaignMetric label="Clics" value="700" detail="Interacciones" />
            <CampaignMetric
              label="Postulaciones"
              value="105"
              detail="Generadas"
            />
          </div>

          <div className="mt-5 rounded-xl bg-slate-900 p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-bold">Campaña destacada</p>
                <p className="mt-1 text-sm text-slate-400">
                  Talento Joven Tech 2026
                </p>
              </div>

              <span className="w-fit rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-bold text-emerald-400">
                Activa
              </span>
            </div>
          </div>
        </article>
      </section>
    </DashboardLayout>
  );
}

function CampaignMetric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-xl bg-slate-900 p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{detail}</p>
    </div>
  );
}
