import Link from "next/link";

import { DashboardLayout } from "@/components/layout/DashboardLayout";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <header className="mb-8">
        <p className="text-sm font-medium text-emerald-400">
          Panel ejecutivo
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Bienvenido a Connect It Empresas
        </h1>

        <p className="mt-2 max-w-3xl text-slate-400">
          Esta es la pantalla principal del panel empresarial.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm text-slate-400">Candidatos</p>
          <p className="mt-3 text-3xl font-bold">248</p>
          <p className="mt-2 text-sm text-emerald-400">+18 esta semana</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm text-slate-400">Vacantes activas</p>
          <p className="mt-3 text-3xl font-bold">12</p>
          <p className="mt-2 text-sm text-emerald-400">3 por vencer</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm text-slate-400">Postulaciones</p>
          <p className="mt-3 text-3xl font-bold">86</p>
          <p className="mt-2 text-sm text-emerald-400">+24 recientes</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm text-slate-400">Match promedio</p>
          <p className="mt-3 text-3xl font-bold">82%</p>
          <p className="mt-2 text-sm text-emerald-400">Talento compatible</p>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6">
        <p className="text-sm font-bold text-emerald-300">
          Dashboard conectado correctamente
        </p>

        <h2 className="mt-3 text-xl font-bold">
          La ruta /dashboard ya funciona
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-300">
          Ahora podés entrar desde login al panel empresarial. Después pegamos
          aquí de nuevo el dashboard ejecutivo completo que ya teníamos.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/candidatos"
            className="rounded-xl bg-emerald-500 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-emerald-400"
          >
            Ver candidatos
          </Link>

          <Link
            href="/postulaciones"
            className="rounded-xl bg-white/10 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-white/15"
          >
            Ver postulaciones
          </Link>
        </div>
      </section>
    </DashboardLayout>
  );
}