import Image from "next/image";
import Link from "next/link";

export default function WelcomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative min-h-screen overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.22),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(37,99,235,0.18),transparent_35%)]" />

        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Image
                src="/assets/CI-01.png"
                alt="Connect It"
                width={48}
                height={48}
                className="h-12 w-auto object-contain"
                priority
              />

              <div>
                <p className="text-lg font-black">Connect It</p>
                <p className="text-xs text-slate-400">Panel empresarial</p>
              </div>
            </div>

            <div className="hidden items-center gap-3 sm:flex">
              <Link
                href="/login"
                className="rounded-xl bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/15"
              >
                Iniciar sesión
              </Link>

              <Link
                href="/registro"
                className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-400"
              >
                Crear cuenta
              </Link>
            </div>
          </header>

          <div className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr]">
            <section>
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-400">
                Gestión segura de talento
              </p>

              <h1 className="mt-6 max-w-3xl text-5xl font-black leading-tight md:text-6xl">
                Conecta tu empresa con talento joven de forma ordenada,
                profesional y confiable.
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
                Connect It permite a empresas gestionar vacantes, candidatos,
                postulaciones y procesos de selección desde un panel
                empresarial diseñado para equipos de RRHH.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="rounded-xl bg-emerald-500 px-6 py-4 text-center text-sm font-black text-white transition hover:bg-emerald-400"
                >
                  Iniciar sesión empresarial
                </Link>

                <Link
                  href="/registro"
                  className="rounded-xl bg-white/10 px-6 py-4 text-center text-sm font-black text-white transition hover:bg-white/15"
                >
                  Crear cuenta de empresa
                </Link>
              </div>

              <div className="mt-10 grid gap-4 md:grid-cols-3">
                <TrustMiniCard
                  title="Acceso protegido"
                  detail="Ingreso privado para empresas."
                />

                <TrustMiniCard
                  title="Procesos claros"
                  detail="Seguimiento visual de candidatos."
                />

                <TrustMiniCard
                  title="Datos organizados"
                  detail="Información centralizada de RRHH."
                />
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/30 backdrop-blur">
              <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-400">
                      Acceso empresarial
                    </p>
                    <h2 className="mt-1 text-2xl font-black">Connect It</h2>
                  </div>

                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                    Privado
                  </span>
                </div>

                <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">
                  <p className="text-sm font-bold text-emerald-300">
                    Entorno protegido para empresas
                  </p>

                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    El panel empresarial está diseñado para que organizaciones
                    autorizadas gestionen procesos de talento en un entorno
                    privado, ordenado y profesional.
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <WelcomeFeature
                    title="Inicio de sesión empresarial"
                    detail="Acceso privado para equipos autorizados de recursos humanos."
                  />

                  <WelcomeFeature
                    title="Empresas verificadas"
                    detail="Las empresas revisadas por Connect Do muestran una insignia de confianza."
                  />

                  <WelcomeFeature
                    title="Gestión responsable de información"
                    detail="Los datos de candidatos, vacantes y procesos se administran dentro del panel."
                  />

                  <WelcomeFeature
                    title="Panel centralizado"
                    detail="Todo el flujo de reclutamiento se organiza desde una sola plataforma."
                  />
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <SecurityCard
                  title="Validación empresarial"
                  detail="El acceso está pensado para organizaciones autorizadas."
                />

                <SecurityCard
                  title="Gestión responsable"
                  detail="Los procesos de talento se administran de forma ordenada."
                />
              </div>
            </section>
          </div>

          <footer className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
            Connect It · Plataforma empresarial para gestión de talento joven
          </footer>
        </div>
      </section>
    </main>
  );
}

function TrustMiniCard({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <p className="font-bold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
    </div>
  );
}

function WelcomeFeature({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl bg-white/[0.04] p-4">
      <div className="flex items-start gap-3">
        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-400" />

        <div>
          <p className="font-bold text-white">{title}</p>
          <p className="mt-1 text-sm leading-6 text-slate-400">{detail}</p>
        </div>
      </div>
    </div>
  );
}

function SecurityCard({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-sm font-bold text-white">{title}</p>
      <p className="mt-2 text-xs leading-5 text-slate-400">{detail}</p>
    </div>
  );
}