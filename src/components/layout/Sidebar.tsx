"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Building2,
  Columns3,
  FileText,
  Home,
  LogOut,
  Megaphone,
  MessageSquare,
  Search,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";

import { cx } from "@/components/ui";
import { initials, photoUrl } from "@/lib/format";
import { logout } from "@/lib/api";

const SECTIONS = [
  {
    items: [
      { label: "Inicio", href: "/dashboard", icon: Home },
      { label: "Mensajes", href: "/mensajes", icon: MessageSquare },
    ],
  },
  {
    title: "contratación",
    items: [
      { label: "Descubrir", href: "/descubrir", icon: Sparkles },
      { label: "Vacantes", href: "/vacantes", icon: Briefcase },
      { label: "Postulaciones", href: "/postulaciones", icon: FileText },
      { label: "Entrevistas", href: "/entrevistas", icon: CalendarDays },
      { label: "Retos", href: "/retos", icon: Trophy },
      { label: "Pipeline", href: "/pipeline", icon: Columns3 },
      { label: "Buscar talento", href: "/candidatos", icon: Search },
    ],
  },
  {
    title: "empresa",
    items: [
      { label: "Perfil de la empresa", href: "/empresa", icon: Building2 },
      { label: "Campañas", href: "/campanas", icon: Megaphone, soon: true },
    ],
  },
];

export function Sidebar({
  companyName,
  logo,
  verified,
  open,
  onClose,
}: {
  companyName: string;
  logo: string | null;
  verified: boolean;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  const content = (
    <div className="flex h-full flex-col text-white">
      <div className="flex items-center gap-3 px-2">
        <Link href="/dashboard" onClick={onClose} className="flex items-center gap-3">
          <Image
            src="/assets/CI-01.png"
            alt="Connect It"
            width={64}
            height={37}
            className="h-11 w-auto"
            priority
          />
          <div className="leading-tight">
            <p className="text-[1.125rem] font-semibold tracking-tight">Connect It</p>
            <p className="font-mono text-[0.6875rem] text-white/45">panel de empresas</p>
          </div>
        </Link>
        <button
          aria-label="Cerrar menú"
          onClick={onClose}
          className="ml-auto rounded p-1 text-white/60 hover:bg-night-2 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="mt-8 min-h-0 flex-1 space-y-6 overflow-y-auto">
        {SECTIONS.map((section, index) => (
          <div key={index}>
            {section.title && (
              <p className="mb-1.5 px-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-white/35">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={cx(
                        "group relative flex items-center gap-3 rounded-md px-2.5 py-2 text-[0.875rem] transition-colors",
                        active
                          ? "bg-brand font-medium text-white shadow-[0_6px_18px_-8px_rgba(0,96,232,0.9)]"
                          : "text-white/70 hover:bg-night-2 hover:text-white"
                      )}
                    >
                      {/* Corchete verde del logo junto a la opción activa. */}
                      {active && (
                        <span className="absolute -left-2.5 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r bg-go-bright" />
                      )}
                      <Icon
                        className={cx(
                          "h-[1.125rem] w-[1.125rem]",
                          active ? "text-white" : "text-white/45 group-hover:text-white/80"
                        )}
                        strokeWidth={1.75}
                      />
                      {item.label}
                      {"soon" in item && item.soon && (
                        <span className="ml-auto font-mono text-[0.625rem] text-white/35">
                          pronto
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-4 border-t border-night-line pt-3">
        <Link
          href="/empresa"
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-md px-2 py-2 hover:bg-night-2"
        >
          {photoUrl(logo) ? (
            // eslint-disable-next-line @next/next/no-img-element -- logo en Cloudinary
            <img
              src={photoUrl(logo)!}
              alt={companyName}
              className="h-9 w-9 shrink-0 rounded-md bg-white object-cover ring-1 ring-night-line"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-night-2 font-mono text-[0.75rem] font-semibold text-go-bright ring-1 ring-night-line">
              {initials(companyName)}
            </span>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate text-[0.8125rem] font-medium">
              {companyName}
              {verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-go-bright" />}
            </p>
            <p className="font-mono text-[0.6875rem] text-white/40">
              {verified ? "● verificada" : "○ sin verificar"}
            </p>
          </div>
        </Link>
        <button
          onClick={logout}
          className="mt-1 flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-[0.8125rem] text-white/55 hover:bg-night-2 hover:text-white"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} /> Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-night px-4 py-6 lg:block">
        {content}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-night/50" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-night px-4 py-6 shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
