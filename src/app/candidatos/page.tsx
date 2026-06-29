import Link from "next/link";

import { DashboardLayout } from "@/components/layout/DashboardLayout";

const candidates = [
  {
    id: "valeria-cruz",
    name: "Valeria Cruz",
    career: "Desarrollo de Software",
    university: "Universidad Tecnológica",
    skills: ["Flutter", "UI/UX", "Git"],
    match: "94%",
  },
  {
    id: "mario-escobar",
    name: "Mario Escobar",
    career: "Diseño UX/UI",
    university: "Universidad Don Bosco",
    skills: ["Figma", "Branding", "Prototipado"],
    match: "89%",
  },
  {
    id: "gabriela-flores",
    name: "Gabriela Flores",
    career: "Marketing Digital",
    university: "Universidad de El Salvador",
    skills: ["SEO", "Redes sociales", "Copywriting"],
    match: "83%",
  },
];

export default function CandidatosPage() {
  return (
    <DashboardLayout>
      <header className="mb-8">
        <p className="text-sm font-medium text-emerald-400">
          Base de talento
        </p>
        <h1 className="mt-2 text-3xl font-bold">Candidatos</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Explora perfiles estudiantiles, habilidades y coincidencias con tus
          oportunidades activas.
        </p>
      </header>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <input
          placeholder="Buscar por nombre o carrera"
          className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
        />

        <select className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none">
          <option>Todas las carreras</option>
          <option>Desarrollo de Software</option>
          <option>Diseño UX/UI</option>
          <option>Marketing Digital</option>
        </select>

        <select className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none">
          <option>Todas las universidades</option>
          <option>Universidad Tecnológica</option>
          <option>Universidad Don Bosco</option>
          <option>Universidad de El Salvador</option>
        </select>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {candidates.map((candidate) => (
          <article
            key={candidate.id}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">{candidate.name}</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {candidate.career}
                </p>
                <p className="text-sm text-slate-500">
                  {candidate.university}
                </p>
              </div>

              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-bold text-emerald-400">
                {candidate.match}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {candidate.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>

            <Link
              href={`/candidatos/${candidate.id}`}
              className="mt-5 block w-full rounded-xl bg-emerald-500 px-4 py-3 text-center text-sm font-bold transition hover:bg-emerald-400"
            >
              Ver perfil
            </Link>
          </article>
        ))}
      </div>
    </DashboardLayout>
  );
}