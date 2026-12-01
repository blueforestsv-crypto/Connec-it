import Image from "next/image";
import Link from "next/link";

const PREVIEW = [
  { name: "Ana López", study: "Ing. de Sistemas · UES", stage: "Entrevista", tone: "bg-[#e6f3f5] text-[#0e7490]" },
  { name: "Luis Pérez", study: "Ing. en Computación · UDB", stage: "Nueva", tone: "bg-brand-soft text-brand" },
  { name: "María Rivas", study: "Estadística · UCA", stage: "Revisada", tone: "bg-[#f1ebfb] text-[#6d3fc7]" },
  { name: "José Martínez", study: "Ing. de Sistemas · UES", stage: "Seleccionado", tone: "bg-go-soft text-go" },
];

const STEPS = [
  ["Publica la vacante", "Aparece en Empleos de Connect Do y avisa a estudiantes con alertas parecidas."],
  ["Revisa a quienes se postulan", "Su trayectoria, habilidades validadas y CV, en un solo lugar."],
  ["Muévelos por etapas", "De nueva a seleccionado, arrastrando en el pipeline."],
  ["Escríbeles directo", "El mensaje les llega a su chat del teléfono."],
];

export default function WelcomePage() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/welcome" className="flex items-center gap-2.5">
          <Image src="/assets/CI-01.png" alt="Connect It" width={30} height={30} priority />
          <span className="text-[15px] font-semibold">Connect It</span>
        </Link>
        <nav className="flex items-center gap-1 text-[14px]">
          <Link href="/login" className="rounded-md px-3 py-1.5 text-muted hover:text-ink">
            Iniciar sesión
          </Link>
          <Link
            href="/registro"
            className="rounded-md bg-brand px-3.5 py-1.5 font-medium text-white hover:bg-brand-hover"
          >
            Crear cuenta
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-16 [&>*]:min-w-0">
        <div>
          <p className="text-[14px] text-muted">Para empresas · El Salvador</p>
          <h1 className="mt-4 font-display text-[52px] leading-[1.02] tracking-[-0.015em] sm:text-[64px]">
            Contrata talento joven sin perderte en hojas de cálculo.
          </h1>
          <p className="mt-6 max-w-lg text-[17px] leading-7 text-muted">
            Connect It es el panel de las empresas en Connect Do: publicas tus
            vacantes, ves a quienes se postulan y llevas el proceso completo
            hasta la contratación.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/registro"
              className="rounded-md bg-brand px-5 py-2.5 text-[15px] font-medium text-white hover:bg-brand-hover"
            >
              Crear cuenta de empresa
            </Link>
            <Link
              href="/login"
              className="rounded-md border border-line-strong bg-surface px-5 py-2.5 text-[15px] font-medium hover:bg-sunken"
            >
              Ya tengo cuenta
            </Link>
          </div>
          <p className="mt-4 text-[13px] text-subtle">
            Usa la misma cuenta de Connect Do.
          </p>
        </div>

        {/* Una muestra de cómo se ve el panel. */}
        <div className="rounded-lg border border-line bg-surface shadow-[0_24px_60px_-28px_rgba(23,24,28,0.25)]">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div>
              <p className="text-[14px] font-semibold">Pasantía en desarrollo frontend</p>
              <p className="text-[12px] text-subtle">Híbrido · San Salvador · 12 postulantes</p>
            </div>
            <span className="rounded bg-go-soft px-1.5 py-0.5 text-[12px] font-medium text-go">
              Abierta
            </span>
          </div>
          <ul>
            {PREVIEW.map((person) => (
              <li
                key={person.name}
                className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sunken text-[12px] font-semibold text-muted">
                  {person.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium">{person.name}</p>
                  <p className="truncate text-[12px] text-subtle">{person.study}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[12px] font-medium ${person.tone}`}>
                  {person.stage}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <h2 className="max-w-xl font-display text-[36px] leading-tight">
            De la vacante a la contratación, en cuatro pasos.
          </h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="border-t border-ink pt-4">
                <span className="tabular font-display text-[28px] leading-none text-subtle">
                  0{index + 1}
                </span>
                <p className="mt-3 text-[15px] font-semibold">{title}</p>
                <p className="mt-1 text-[14px] leading-6 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-[13px] text-subtle sm:flex-row sm:justify-between sm:px-8">
        <p>Connect It · Panel para empresas de Connect Do</p>
        <p>Hecho en El Salvador</p>
      </footer>
    </main>
  );
}
