import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";

const campaigns = [
  {
    id: "camp-001",
    title: "Talento Joven Tech 2026",
    type: "Reclutamiento universitario",
    status: "Activa",
    audience: "Estudiantes de software y sistemas",
    reach: "3,420",
    clicks: "486",
    applications: "74",
    date: "15 jul - 30 jul",
  },
  {
    id: "camp-002",
    title: "Convocatoria Pasantías UX/UI",
    type: "Pasantías",
    status: "Programada",
    audience: "Diseño, multimedia y comunicación",
    reach: "1,890",
    clicks: "214",
    applications: "31",
    date: "01 ago - 15 ago",
  },
  {
    id: "camp-003",
    title: "Horas Sociales Marketing Digital",
    type: "Horas sociales",
    status: "Borrador",
    audience: "Marketing, comunicaciones y RRPP",
    reach: "0",
    clicks: "0",
    applications: "0",
    date: "Sin fecha",
  },
];

const calendarItems = [
  {
    day: "15",
    month: "Jul",
    title: "Inicio Talento Joven Tech",
    detail: "Campaña activa",
  },
  {
    day: "22",
    month: "Jul",
    title: "Revisión de resultados",
    detail: "Medición intermedia",
  },
  {
    day: "01",
    month: "Ago",
    title: "Lanzamiento UX/UI",
    detail: "Campaña programada",
  },
];

export default function CampanasPage() {
  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-400">
            Atracción de talento
          </p>
          <h1 className="mt-2 text-3xl font-bold">Campañas</h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Gestiona campañas de reclutamiento, convocatorias universitarias y
            publicaciones estratégicas para atraer candidatos.
          </p>
        </div>

        <button className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
          Nueva campaña
        </button>
      </header>

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Campañas activas" value="2" detail="En ejecución" />
        <StatCard title="Alcance total" value="5.3k" detail="Últimos 30 días" />
        <StatCard title="Clics" value="700" detail="Interacciones" />
        <StatCard title="Postulaciones" value="105" detail="Generadas" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
              <input
                placeholder="Buscar campaña"
                className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
              />

              <select className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none">
                <option>Todos los estados</option>
                <option>Activa</option>
                <option>Programada</option>
                <option>Borrador</option>
                <option>Finalizada</option>
              </select>
            </div>
          </div>

          {campaigns.map((campaign) => (
            <article
              key={campaign.id}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold">{campaign.title}</h2>
                    <StatusBadge status={campaign.status} />
                  </div>

                  <p className="mt-2 text-sm text-slate-400">
                    {campaign.type}
                  </p>

                  <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
                    Audiencia: {campaign.audience}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Fecha: {campaign.date}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <Metric label="Alcance" value={campaign.reach} />
                  <Metric label="Clics" value={campaign.clicks} />
                  <Metric label="Post." value={campaign.applications} />
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
                  Ver resultados
                </button>

                <button className="rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15">
                  Editar campaña
                </button>

                <button className="rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/10">
                  Duplicar
                </button>
              </div>
            </article>
          ))}
        </div>

        <aside className="space-y-6">
          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-xl font-bold">Calendario</h2>
            <p className="mt-2 text-sm text-slate-400">
              Próximos eventos y fechas clave de campañas.
            </p>

            <div className="mt-5 space-y-4">
              {calendarItems.map((item) => (
                <div
                  key={`${item.day}-${item.title}`}
                  className="flex gap-4 rounded-xl bg-slate-900 p-4"
                >
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                    <span className="text-xs font-bold">{item.month}</span>
                    <span className="text-lg font-bold">{item.day}</span>
                  </div>

                  <div>
                    <p className="font-bold">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-xl font-bold">Canales</h2>

            <div className="mt-5 space-y-3">
              <Channel name="App Connect Do" value="Principal" />
              <Channel name="Universidades" value="Aliados" />
              <Channel name="Redes sociales" value="Difusión" />
              <Channel name="Correo" value="Seguimiento" />
            </div>
          </article>

          <article className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">
            <p className="text-sm font-bold text-emerald-300">
              Recomendación IA
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              La campaña de pasantías frontend está generando buen interés.
              Conviene reforzarla con candidatos de ciclos intermedios y
              publicaciones enfocadas en aprendizaje práctico.
            </p>
          </article>
        </aside>
      </section>
    </DashboardLayout>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-900 px-4 py-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-bold text-white">{value}</p>
    </div>
  );
}

function Channel({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-900 p-4">
      <p className="text-sm font-bold">{name}</p>
      <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
        {value}
      </span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Activa: "bg-emerald-500/15 text-emerald-300",
    Programada: "bg-blue-500/15 text-blue-300",
    Borrador: "bg-orange-500/15 text-orange-300",
    Finalizada: "bg-slate-500/15 text-slate-300",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${
        styles[status] ?? "bg-white/10 text-slate-300"
      }`}
    >
      {status}
    </span>
  );
}