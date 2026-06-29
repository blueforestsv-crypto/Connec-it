import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="grid min-h-screen lg:grid-cols-[0.95fr_1fr]">
        <div className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-xl">
            <div className="mb-8">
              <Link
                href="/login"
                className="text-sm font-bold text-emerald-400 hover:text-emerald-300"
              >
                ← Volver al inicio de sesión
              </Link>

              {/* PON AQUÍ TU LOGO */}
              <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-xl font-black text-emerald-300">
                CI
              </div>

              <p className="mt-6 text-sm font-medium text-emerald-400">
                Registro empresarial
              </p>

              <h1 className="mt-2 text-3xl font-bold">
                Crea el acceso de tu empresa
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
                Registra tu organización para gestionar vacantes, candidatos,
                postulaciones y procesos de selección desde Connect It.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/20">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="text-sm font-bold text-slate-300">
                    Nombre de la empresa
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Grupo Empresarial ABC"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300">
                    Sector
                  </label>
                  <select className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition focus:border-emerald-500">
                    <option>Tecnología</option>
                    <option>Marketing</option>
                    <option>Educación</option>
                    <option>Servicios profesionales</option>
                    <option>Otro</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300">
                    Tamaño de empresa
                  </label>
                  <select className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition focus:border-emerald-500">
                    <option>1 - 10 colaboradores</option>
                    <option>11 - 50 colaboradores</option>
                    <option>51 - 200 colaboradores</option>
                    <option>Más de 200 colaboradores</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300">
                    Nombre del responsable
                  </label>
                  <input
                    type="text"
                    placeholder="Nombre completo"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300">
                    Cargo
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Coordinador de RRHH"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300">
                    Correo empresarial
                  </label>
                  <input
                    type="email"
                    placeholder="rrhh@empresa.com"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    placeholder="0000-0000"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300">
                    Confirmar contraseña
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <p className="text-xs font-bold text-emerald-300">
                  Verificación empresarial
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-300">
                  Para proteger la información de candidatos y empresas, las
                  cuentas empresariales pueden pasar por una validación antes de
                  publicar oportunidades.
                </p>
              </div>

              <label className="mt-5 flex gap-3 text-sm leading-6 text-slate-400">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-white/10 bg-slate-900"
                />
                Acepto que Connect It gestione la información empresarial y los
                datos del proceso de reclutamiento bajo un entorno protegido.
              </label>

              <Link
                href="/dashboard"
                className="mt-6 block w-full rounded-xl bg-emerald-500 px-5 py-3 text-center text-sm font-black text-white transition hover:bg-emerald-400"
              >
                Crear cuenta empresarial
              </Link>
            </div>
          </div>
        </div>

        <div className="relative hidden overflow-hidden border-l border-white/10 bg-slate-900 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.25),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(37,99,235,0.18),transparent_35%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between p-12">
            <div>
              <h2 className="max-w-xl text-5xl font-black leading-tight">
                Un entorno seguro para conectar empresas con talento joven.
              </h2>

              <p className="mt-5 max-w-lg text-lg leading-8 text-slate-300">
                Connect It permite gestionar oportunidades, postulaciones,
                comunicación y seguimiento de candidatos con una experiencia
                clara y profesional.
              </p>
            </div>

            <div className="grid gap-4">
              <SecurityPoint
                title="Control de acceso"
                detail="Solo usuarios autorizados pueden ingresar al panel empresarial."
              />

              <SecurityPoint
                title="Gestión responsable"
                detail="Los datos de candidatos se presentan de forma ordenada para procesos de selección."
              />

              <SecurityPoint
                title="Confianza institucional"
                detail="El registro empresarial ayuda a validar quién publica oportunidades."
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function SecurityPoint({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
      <p className="font-bold text-white">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
    </div>
  );
}