import Image from "next/image";
import Link from "next/link";

const PREVIEW = [
  { name: "Ana López", study: "Ing. de Sistemas · UES", stage: "Entrevista", tone: "bg-[#e5f6fb] text-[#0b6f8c]" },
  { name: "Luis Pérez", study: "Ing. en Computación · UDB", stage: "Nueva", tone: "bg-brand-soft text-brand" },
  { name: "María Rivas", study: "Estadística · UCA", stage: "Revisada", tone: "bg-[#eef1ff] text-[#3646c9]" },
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
      <section
        className="bg-night text-white"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "2.5rem 2.5rem",
        }}
      >
        <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
          <Link href="/welcome" className="flex items-center gap-3">
            <Image
              src="/assets/CI-01.png"
              alt="Connect It"
              width={84}
              height={49}
              className="h-9 w-auto sm:h-12"
              priority
            />
            <span className="hidden whitespace-nowrap text-[1.25rem] font-semibold tracking-tight sm:inline">
              Connect It
            </span>
          </Link>
          <nav className="flex items-center gap-2 text-[0.875rem]">
            <Link
              href="/login"
              className="whitespace-nowrap rounded-md px-2 py-1.5 text-white/70 hover:text-white sm:px-3"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/registro"
              className="whitespace-nowrap rounded-md bg-brand px-3 py-2 font-medium text-white hover:bg-brand-hover sm:px-4"
            >
              Crear cuenta
            </Link>
          </nav>
        </header>

        <div className="mx-auto grid max-w-7xl gap-14 px-5 pb-24 pt-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-16 [&>*]:min-w-0">
          <div>
            <p className="font-mono text-[0.8125rem] text-white/55">
              <span className="text-go-bright">[</span> para empresas{" "}
              <span className="text-go-bright">]</span>
            </p>
            <h1 className="mt-5 text-[3rem] font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[3.75rem]">
              Contrata talento joven,{" "}
              <span className="text-[#4d93ff]">rápido</span> y{" "}
              <span className="text-go-bright">sin hojas de cálculo.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-7 text-white/65">
              Connect It es el panel de las empresas en Connect Do: publicas tus
              vacantes, ves a quienes se postulan y llevas el proceso completo
              hasta la contratación.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/registro"
                className="rounded-md bg-brand px-5 py-3 text-[0.9375rem] font-medium text-white shadow-[0_10px_30px_-10px_rgba(0,96,232,0.9)] hover:bg-brand-hover"
              >
                Crear cuenta de empresa
              </Link>
              <Link
                href="/login"
                className="rounded-md border border-white/20 px-5 py-3 text-[0.9375rem] font-medium text-white hover:bg-white/10"
              >
                Ya tengo cuenta
              </Link>
            </div>
            <p className="mt-4 font-mono text-[0.75rem] text-white/40">
              usa la misma cuenta de Connect Do
            </p>
          </div>

          {/* Una muestra de cómo se ve el panel. */}
          <div className="overflow-hidden rounded-lg bg-surface text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
            <div className="flex items-center gap-1.5 border-b border-line bg-sunken px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-go-bright" />
              <span className="ml-3 font-mono text-[0.6875rem] text-subtle">~/vacantes/pasantia-frontend</span>
            </div>
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div>
                <p className="text-[0.875rem] font-semibold">Pasantía en desarrollo frontend</p>
                <p className="font-mono text-[0.6875rem] text-subtle">híbrido · san salvador · 12 postulantes</p>
              </div>
              <span className="rounded bg-go-soft px-1.5 py-0.5 text-[0.75rem] font-medium text-go">
                Abierta
              </span>
            </div>
            <ul>
              {PREVIEW.map((person) => (
                <li
                  key={person.name}
                  className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft font-mono text-[0.75rem] font-semibold text-brand">
                    {person.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.875rem] font-medium">{person.name}</p>
                    <p className="truncate text-[0.75rem] text-subtle">{person.study}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[0.75rem] font-medium ${person.tone}`}>
                    {person.stage}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <p className="font-mono text-[0.8125rem] text-subtle">
            <span className="text-go-bright">[</span> cómo funciona{" "}
            <span className="text-go-bright">]</span>
          </p>
          <h2 className="mt-3 max-w-2xl text-[2.25rem] font-semibold leading-tight tracking-[-0.025em]">
            De la vacante a la contratación, en cuatro pasos.
          </h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="border-t-2 border-brand pt-4">
                <span className="font-mono text-[0.875rem] font-semibold text-brand">
                  0{index + 1}
                </span>
                <p className="mt-2 text-[1rem] font-semibold">{title}</p>
                <p className="mt-1 text-[0.875rem] leading-6 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="bg-night">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 font-mono text-[0.75rem] text-white/40 sm:flex-row sm:justify-between sm:px-8">
          <p>connect it · panel de empresas de connect do</p>
          <p>© Connect It</p>
        </div>
      </footer>
    </main>
  );
}
