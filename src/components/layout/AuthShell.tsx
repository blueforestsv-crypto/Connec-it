import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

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
    <main className="min-h-screen">
      <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
        <aside className="hidden flex-col justify-between border-r border-line px-14 py-12 lg:flex">
          <Link href="/welcome" className="flex items-center gap-2.5">
            <Image src="/assets/CI-01.png" alt="Connect It" width={30} height={30} priority />
            <span className="text-[15px] font-semibold">Connect It</span>
          </Link>

          <div className="max-w-xl">
            <p className="font-display text-[56px] leading-[1.02] tracking-[-0.015em]">
              El talento joven que tu empresa busca,{" "}
              <em className="text-brand">ya está en Connect Do.</em>
            </p>
            <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-line pt-6">
              {[
                ["Vacantes", "Publica y cierra ofertas en segundos."],
                ["Pipeline", "Mueve a cada persona por etapa."],
                ["Mensajes", "Les llegan a su chat del teléfono."],
              ].map(([term, text]) => (
                <div key={term}>
                  <dt className="text-[13px] font-semibold">{term}</dt>
                  <dd className="mt-1 text-[13px] leading-5 text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="text-[12px] text-subtle">Panel para empresas de Connect Do</p>
        </aside>

        <div className="flex items-center justify-center bg-surface px-5 py-10">
          <div className="w-full max-w-sm">
            <Link href="/welcome" className="mb-10 flex items-center gap-2.5 lg:hidden">
              <Image src="/assets/CI-01.png" alt="Connect It" width={28} height={28} />
              <span className="text-[15px] font-semibold">Connect It</span>
            </Link>
            <h1 className="font-display text-[34px] leading-tight">{title}</h1>
            <p className="mt-1.5 text-[14px] leading-6 text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-[14px] text-muted">{footer}</div>}
          </div>
        </div>
      </div>
    </main>
  );
}
