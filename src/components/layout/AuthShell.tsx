import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BarChart3, ShieldCheck, Users } from "lucide-react";

const POINTS = [
  {
    icon: Users,
    title: "Talento joven verificado",
    text: "Estudiantes y recién graduados de Connect Do, con su trayectoria y CV.",
  },
  {
    icon: BarChart3,
    title: "Todo el proceso en un lugar",
    text: "Vacantes, postulaciones, pipeline y mensajes conectados con la app.",
  },
  {
    icon: ShieldCheck,
    title: "Acceso solo para empresas",
    text: "Sesiones seguras y datos de cada candidato protegidos.",
  },
];

/** Marco de "Iniciar sesión" y "Crear cuenta". */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="grid min-h-screen lg:grid-cols-[1fr_1fr]">
        <aside className="relative hidden overflow-hidden border-r border-white/10 bg-slate-900 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.25),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(37,99,235,0.2),transparent_40%)]" />
          <div className="relative z-10 flex h-full flex-col justify-between p-12">
            <Link href="/welcome" className="flex items-center gap-3">
              <Image src="/assets/CI-01.png" alt="Connect It" width={52} height={52} priority />
              <div>
                <p className="text-xl font-bold">Connect It</p>
                <p className="text-sm text-slate-400">Panel empresarial</p>
              </div>
            </Link>
            <div>
              <h2 className="max-w-lg text-4xl font-bold leading-tight">
                Encuentra al talento joven que tu empresa necesita.
              </h2>
              <ul className="mt-10 space-y-5">
                {POINTS.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex gap-4">
                    <div className="h-fit rounded-xl bg-emerald-500/15 p-2.5 text-emerald-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold">{title}</p>
                      <p className="mt-0.5 text-sm text-slate-400">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-slate-500">Parte del ecosistema Connect Do.</p>
          </div>
        </aside>

        <div className="flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-md">
            <Link href="/welcome" className="mb-8 flex items-center gap-3 lg:hidden">
              <Image src="/assets/CI-01.png" alt="Connect It" width={44} height={44} />
              <p className="text-lg font-bold">Connect It</p>
            </Link>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>}
          </div>
        </div>
      </section>
    </main>
  );
}
