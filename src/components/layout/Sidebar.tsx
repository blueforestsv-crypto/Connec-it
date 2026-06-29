"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
  },
  {
    label: "Candidatos",
    href: "/candidatos",
  },
  {
    label: "Vacantes",
    href: "/vacantes",
  },
  {
    label: "Postulaciones",
    href: "/postulaciones",
  },
  {
    label: "Pipeline RRHH",
    href: "/pipeline",
  },
  {
    label: "Mensajes",
    href: "/mensajes",
  },
  {
    label: "Campañas",
    href: "/campanas",
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-white/10 bg-slate-900/80 p-6 lg:flex lg:flex-col">
      <div className="min-h-0 flex-1">
        <div className="mb-10 flex items-center gap-3">
          {/* PON AQUÍ TU LOGO */}
          <img
            src="/assets/CI-01.png"
            alt="Connect It"
            className="h-12 w-auto object-contain"
          />

          <div>
            <h1 className="text-2xl font-bold text-white">Connect It</h1>
            <p className="mt-1 text-sm text-slate-400">Panel empresarial</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-5">
        <div className="mb-4 rounded-2xl bg-white/[0.04] p-4">
          <p className="text-sm font-bold text-white">Empresa demo</p>
          <p className="mt-1 text-xs text-slate-500">Sesión empresarial</p>
        </div>

        <Link
          href="/welcome"
          className="block w-full rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-bold text-slate-300 transition hover:bg-red-500/10 hover:text-red-300"
        >
          Salir
        </Link>
      </div>
    </aside>
  );
}