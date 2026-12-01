"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Columns3,
  FileText,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Users,
  X,
} from "lucide-react";

import { cx } from "@/components/ui";
import { logout } from "@/lib/api";

const menuItems = [
  { label: "Panel", href: "/dashboard", icon: LayoutDashboard },
  { label: "Vacantes", href: "/vacantes", icon: Briefcase },
  { label: "Postulaciones", href: "/postulaciones", icon: FileText },
  { label: "Pipeline RRHH", href: "/pipeline", icon: Columns3 },
  { label: "Buscar talento", href: "/candidatos", icon: Users },
  { label: "Mensajes", href: "/mensajes", icon: MessageSquare },
  { label: "Mi empresa", href: "/empresa", icon: Building2 },
  { label: "Campañas", href: "/campanas", icon: Megaphone, soon: true },
];

export function Sidebar({
  companyName,
  verified,
  open,
  onClose,
}: {
  companyName: string;
  verified: boolean;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  const content = (
    <div className="flex h-full flex-col">
      <div className="mb-8 flex items-center gap-3">
        <Image
          src="/assets/CI-01.png"
          alt="Connect It"
          width={44}
          height={44}
          className="h-11 w-auto object-contain"
          priority
        />
        <div>
          <p className="text-xl font-bold leading-tight">Connect It</p>
          <p className="text-xs text-slate-400">Panel empresarial</p>
        </div>
        <button
          aria-label="Cerrar menú"
          onClick={onClose}
          className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cx(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                  : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {item.label}
              {item.soon && (
                <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                  Pronto
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-white/10 pt-5">
        <Link
          href="/empresa"
          onClick={onClose}
          className="mb-3 block rounded-2xl bg-white/[0.04] p-4 transition hover:bg-white/[0.07]"
        >
          <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
            {companyName}
            {verified && <BadgeCheck className="h-4 w-4 shrink-0 text-sky-400" />}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {verified ? "Empresa verificada" : "Empresa sin verificar"}
          </p>
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" /> Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Escritorio */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-white/10 bg-slate-900/70 p-6 lg:block">
        {content}
      </aside>

      {/* Celular: panel deslizable */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-slate-900 p-6">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
