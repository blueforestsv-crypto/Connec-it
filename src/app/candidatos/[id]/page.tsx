import Link from "next/link";

import { DashboardLayout } from "@/components/layout/DashboardLayout";

const candidates = {
  "valeria-cruz": {
    name: "Valeria Cruz",
    career: "Desarrollo de Software",
    university: "Universidad Tecnológica",
    cycle: "Ciclo 06",
    email: "valeria.cruz@email.com",
    phone: "7777-1234",
    location: "San Salvador",
    match: "94%",
    status: "Candidata sugerida",
    about:
      "Estudiante enfocada en desarrollo frontend, interfaces móviles y soluciones digitales para mejorar procesos internos.",
    skills: ["Flutter", "React", "UI/UX", "Git", "Bases de datos"],
    cv: "CV_Valeria_Cruz.pdf",
    appliedTo: "Pasantía en Desarrollo Frontend",
  },
  "mario-escobar": {
    name: "Mario Escobar",
    career: "Diseño UX/UI",
    university: "Universidad Don Bosco",
    cycle: "Ciclo 08",
    email: "mario.escobar@email.com",
    phone: "7222-8899",
    location: "Soyapango",
    match: "89%",
    status: "Perfil creativo",
    about:
      "Diseñador con interés en experiencia de usuario, prototipado y creación de productos digitales centrados en personas.",
    skills: ["Figma", "Branding", "Prototipado", "Investigación UX"],
    cv: "CV_Mario_Escobar.pdf",
    appliedTo: "Diseñador UX/UI Junior",
  },
  "gabriela-flores": {
    name: "Gabriela Flores",
    career: "Marketing Digital",
    university: "Universidad de El Salvador",
    cycle: "Ciclo 05",
    email: "gabriela.flores@email.com",
    phone: "7111-4500",
    location: "Santa Tecla",
    match: "83%",
    status: "Potencial marketing",
    about:
      "Perfil orientado a comunicación digital, redes sociales, contenido y análisis básico de campañas.",
    skills: ["SEO", "Redes sociales", "Copywriting", "Canva", "Meta Ads"],
    cv: "CV_Gabriela_Flores.pdf",
    appliedTo: "Apoyo en Marketing Digital",
  },
};

type CandidateId = keyof typeof candidates;

type CandidateDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CandidateDetailPage({
  params,
}: CandidateDetailPageProps) {
  const { id } = await params;

  const candidate = candidates[id as CandidateId];

  if (!candidate) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
          <p className="text-sm font-medium text-red-400">
            Candidato no encontrado
          </p>

          <h1 className="mt-2 text-3xl font-bold">No existe este perfil</h1>

          <p className="mt-2 text-slate-400">
            El candidato solicitado no está disponible en esta demo.
          </p>

          <Link
            href="/candidatos"
            className="mt-6 inline-flex rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-400"
          >
            Volver a candidatos
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <Link
          href="/candidatos"
          className="text-sm font-medium text-emerald-400 hover:text-emerald-300"
        >
          ← Volver a candidatos
        </Link>

        <div className="mt-5 flex flex-col gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-500 text-2xl font-bold text-white">
              {candidate.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </div>

            <div>
              <p className="text-sm font-medium text-emerald-400">
                {candidate.status}
              </p>

              <h1 className="mt-1 text-3xl font-bold">{candidate.name}</h1>

              <p className="mt-1 text-slate-400">
                {candidate.career} · {candidate.university}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-500/15 px-5 py-4 text-center">
            <p className="text-sm text-emerald-300">Coincidencia</p>
            <p className="text-3xl font-bold text-emerald-400">
              {candidate.match}
            </p>
          </div>
        </div>
      </div>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Sobre el candidato</h2>

            <p className="mt-3 leading-7 text-slate-300">
              {candidate.about}
            </p>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Habilidades</h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {candidate.skills.map((skill) => (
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
            <h2 className="text-xl font-bold">Proceso asociado</h2>

            <div className="mt-4 rounded-xl bg-slate-900 p-4">
              <p className="text-sm text-slate-400">Aplicando a</p>

              <p className="mt-1 font-bold">{candidate.appliedTo}</p>

              <p className="mt-2 text-sm text-slate-500">
                Estado sugerido: Nuevo candidato para revisión.
              </p>
            </div>
          </article>
        </div>

        <aside className="space-y-6">
          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Información general</h2>

            <div className="mt-4 space-y-4 text-sm">
              <InfoRow label="Correo" value={candidate.email} />
              <InfoRow label="Teléfono" value={candidate.phone} />
              <InfoRow label="Ubicación" value={candidate.location} />
              <InfoRow label="Ciclo" value={candidate.cycle} />
              <InfoRow label="CV" value={candidate.cv} />
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-xl font-bold">Acciones RRHH</h2>

            <div className="mt-5 space-y-3">
              <button className="w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
                Contactar candidato
              </button>

              <button className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15">
                Guardar candidato
              </button>

              <button className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15">
                Mover a pipeline
              </button>

              <button className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/10">
                Descargar CV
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