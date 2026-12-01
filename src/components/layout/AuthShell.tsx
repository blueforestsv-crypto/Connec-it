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
        <aside
          className="relative hidden flex-col justify-between overflow-hidden bg-night px-14 py-12 text-white lg:flex"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "2.5rem 2.5rem",
          }}
        >
          <Link href="/welcome" className="flex items-center gap-4">
            <Image
              src="/assets/CI-01.png"
              alt="Connect It"
              width={96}
              height={56}
              className="h-14 w-auto"
              priority
            />
            <div>
              <p className="text-[1.375rem] font-semibold tracking-tight">Connect It</p>
              <p className="font-mono text-[0.75rem] text-white/45">panel de empresas</p>
            </div>
          </Link>

          <div className="max-w-xl">
            <p className="font-mono text-[0.8125rem] text-white/50">
              <span className="text-go-bright">[</span> connect do · empresas{" "}
              <span className="text-go-bright">]</span>
            </p>
            <h2 className="mt-5 text-[3rem] font-semibold leading-[1.05] tracking-[-0.03em]">
              El talento joven que buscas{" "}
              <span className="text-[#4d93ff]">ya está</span>{" "}
              <span className="text-go-bright">en Connect Do.</span>
            </h2>
            <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-night-line pt-6">
              {[
                ["01", "Vacantes", "Publica y cierra ofertas en segundos."],
                ["02", "Pipeline", "Mueve a cada persona por etapa."],
                ["03", "Mensajes", "Les llegan a su chat del teléfono."],
              ].map(([n, term, text]) => (
                <div key={term}>
                  <dt className="font-mono text-[0.75rem] text-go-bright">{n}</dt>
                  <dd className="mt-1 text-[0.875rem] font-semibold">{term}</dd>
                  <dd className="mt-1 text-[0.8125rem] leading-5 text-white/55">{text}</dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="font-mono text-[0.6875rem] text-white/35">© Connect It</p>
        </aside>

        <div className="flex items-center justify-center bg-surface px-5 py-10">
          <div className="w-full max-w-sm">
            <Link href="/welcome" className="mb-10 flex items-center gap-3 lg:hidden">
              <Image src="/assets/CI-01.png" alt="Connect It" width={72} height={42} className="h-10 w-auto" />
              <span className="text-[1.125rem] font-semibold">Connect It</span>
            </Link>
            <h1 className="font-display text-[1.875rem] leading-tight">{title}</h1>
            <p className="mt-1.5 text-[0.875rem] leading-6 text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-[0.875rem] text-muted">{footer}</div>}
          </div>
        </div>
      </div>
    </main>
  );
}
