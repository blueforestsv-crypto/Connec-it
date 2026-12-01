"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { loginCompany, saveSession, wakeUpApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Despierta la API mientras el usuario escribe sus credenciales.
  useEffect(() => {
    wakeUpApi();
  }, []);

  async function handleLogin() {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await loginCompany(email, password);

      saveSession(data.access_token, data.refresh_token);

      router.push("/dashboard");
    } catch (error) {
      console.error("Login error:", error);

      const message =
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión. Revisa el correo y la contraseña.";

      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="grid min-h-screen lg:grid-cols-[1fr_0.95fr]">
        <div className="relative hidden overflow-hidden border-r border-white/10 bg-slate-900 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.25),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(37,99,235,0.18),transparent_35%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between p-12">
            <div>
              <img
                src="/assets/CI-01.png"
                alt="Connect It"
                className="h-14 w-auto object-contain"
              />

              <h1 className="mt-8 max-w-xl text-5xl font-black leading-tight">
                Connect It para empresas.
              </h1>

              <p className="mt-5 max-w-lg text-lg leading-8 text-slate-300">
                Gestiona candidatos, vacantes, campañas y procesos de selección
                desde un panel empresarial diseñado para equipos de RRHH.
              </p>
            </div>

            <div className="grid gap-4">
              <TrustCard
                title="Acceso protegido"
                detail="Ingreso empresarial con credenciales privadas y sesiones controladas."
              />

              <TrustCard
                title="Datos organizados"
                detail="Perfiles, postulaciones y procesos centralizados en un solo entorno."
              />

              <TrustCard
                title="Gestión profesional"
                detail="Herramientas visuales para dar seguimiento al talento de forma clara."
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            <div className="mb-10 text-center lg:text-left">
              <img
                src="/assets/CI-01.png"
                alt="Connect It"
                className="mx-auto h-14 w-auto object-contain lg:mx-0"
              />

              <p className="mt-6 text-sm font-medium text-emerald-400">
                Acceso empresarial seguro
              </p>

              <h2 className="mt-2 text-3xl font-bold">Iniciar sesión</h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Ingresa al panel de administración para revisar talento,
                postulaciones y procesos activos.
              </p>
            </div>

            <div className="space-y-5 rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/20">
              <div>
                <label className="text-sm font-bold text-slate-300">
                  Correo empresarial
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="rrhh@empresa.com"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-300">
                    Contraseña
                  </label>

                  <button
                    type="button"
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                <div className="relative mt-2">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        handleLogin();
                      }
                    }}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 pr-16 text-sm outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    {showPassword ? "Ocultar" : "Ver"}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4">
                  <p className="text-sm font-bold text-red-300">
                    {errorMessage}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoading}
                className="block w-full rounded-xl bg-emerald-500 px-5 py-3 text-center text-sm font-black text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Entrando..." : "Entrar al panel"}
              </button>

              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <p className="text-xs font-bold text-emerald-300">
                  Seguridad del panel
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-300">
                  El acceso empresarial está diseñado para proteger información
                  de candidatos, procesos y comunicaciones internas.
                </p>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-400">
              ¿Tu empresa aún no tiene cuenta?{" "}
              <Link
                href="/registro"
                className="font-bold text-emerald-400 hover:text-emerald-300"
              >
                Solicitar registro empresarial
              </Link>
            </p>

            <p className="mt-4 text-center text-sm">
              <Link
                href="/welcome"
                className="font-bold text-slate-500 hover:text-slate-300"
              >
                Volver a bienvenida
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

function TrustCard({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
      <p className="font-bold text-white">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
    </div>
  );
}