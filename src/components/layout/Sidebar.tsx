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
  Home,
  LogOut,
  Megaphone,
  MessageSquare,
  Search,
  X,
} from "lucide-react";

import { Avatar, cx } from "@/components/ui";
import { logout } from "@/lib/api";

const SECTIONS = [
  {
    items: [
      { label: "Inicio", href: "/dashboard", icon: Home },
      { label: "Mensajes", href: "/mensajes", icon: MessageSquare },
    ],
  },
  {
    title: "Contratación",
    items: [
      { label: "Vacantes", href: "/vacantes", icon: Briefcase },
      { label: "Postulaciones", href: "/postulaciones", icon: FileText },
      { label: "Pipeline", href: "/pipeline", icon: Columns3 },
      { label: "Buscar talento", href: "/candidatos", icon: Search },
    ],
  },
  {
    title: "Empresa",
    items: [
      { label: "Perfil de la empresa", href: "/empresa", icon: Building2 },
      { label: "Campañas", href: "/campanas", icon: Megaphone, soon: true },
    ],
  },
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
      <div className="flex items-center gap-2.5 px-2">
        <Image
          src="/assets/CI-01.png"
          alt="Connect It"
          width={28}
          height={28}
          className="h-7 w-auto"
          priority
        />
        <span className="text-[15px] font-semibold tracking-tight">Connect It</span>
        <button
          aria-label="Cerrar menú"
          onClick={onClose}
          className="ml-auto rounded p-1 text-muted hover:bg-sunken lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="mt-6 min-h-0 flex-1 space-y-5 overflow-y-auto">
        {SECTIONS.map((section, index) => (
          <div key={index}>
            {section.title && (
              <p className="mb-1 px-2 text-[12px] text-subtle">{section.title}</p>
            )}
            <ul className="space-y-px">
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
                        "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[14px] transition-colors",
                        active
                          ? "bg-surface font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-line"
                          : "text-muted hover:bg-sunken hover:text-ink"
                      )}
                    >
                      <Icon
                        className={cx("h-4 w-4", active ? "text-brand" : "text-subtle")}
                        strokeWidth={1.75}
                      />
                      {item.label}
                      {"soon" in item && item.soon && (
                        <span className="ml-auto text-[11px] text-subtle">pronto</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-4 border-t border-line pt-3">
        <Link
          href="/empresa"
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-sunken"
        >
          <Avatar name={companyName} size={28} />
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate text-[13px] font-medium">
              {companyName}
              {verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand" />}
            </p>
            <p className="text-[12px] text-subtle">
              {verified ? "Verificada" : "Sin verificar"}
            </p>
          </div>
        </Link>
        <button
          onClick={logout}
          className="mt-1 flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] text-muted hover:bg-sunken hover:text-ink"
        >
          <LogOut className="h-4 w-4 text-subtle" strokeWidth={1.75} /> Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-line px-3 py-5 lg:block">
        {content}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/30" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-line bg-canvas px-3 py-5 shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
