"use client";

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { Building2, LogOut, Menu } from "lucide-react";

import { Button, Input, Spinner } from "@/components/ui";
import { apiGet, apiPut, hasSession, logout } from "@/lib/api";
import type { Me } from "@/lib/types";
import { useResource } from "@/lib/useResource";
import { Sidebar } from "./Sidebar";

type CompanyContext = { me: Me; reload: () => void };

const Context = createContext<CompanyContext | null>(null);

/** La empresa que inició sesión (dentro del panel). */
export function useCompany() {
  const value = useContext(Context);
  if (!value) throw new Error("useCompany fuera de DashboardLayout");
  return value;
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  // Sin sesión: directo al login (la petición no se hace).
  const { data: me, error, reload: load } = useResource(() =>
    hasSession()
      ? apiGet<Me>("/auth/me")
      : new Promise<Me>(() => {
          window.location.href = "/login";
        })
  );

  if (!me) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
        {error ? (
          <div className="max-w-md text-center">
            <p className="font-semibold text-rose-300">{error}</p>
            <Button className="mt-4" variant="secondary" onClick={load}>
              Reintentar
            </Button>
          </div>
        ) : (
          <Spinner label="Abriendo tu panel…" />
        )}
      </main>
    );
  }

  if (me.account_type !== "company") {
    return <NotACompany me={me} onConverted={load} />;
  }

  return (
    <Context.Provider value={{ me, reload: load }}>
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_40%)]" />
        <div className="relative flex min-h-screen">
          <Sidebar
            companyName={me.first_name}
            verified={me.company_verified}
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
          />

          <section className="min-w-0 flex-1">
            {/* Barra superior en celular */}
            <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-slate-950/90 px-4 py-3 backdrop-blur lg:hidden">
              <button
                aria-label="Abrir menú"
                onClick={() => setMenuOpen(true)}
                className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
              >
                <Menu className="h-5 w-5" />
              </button>
              <p className="font-bold">Connect It</p>
            </div>

            <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-10">{children}</div>
          </section>
        </div>
      </main>
    </Context.Provider>
  );
}

/** Entró con una cuenta de estudiante: convertirla en empresa o salir. */
function NotACompany({ me, onConverted }: { me: Me; onConverted: () => void }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function convert() {
    try {
      setSaving(true);
      setError("");
      await apiPut("/auth/account-type", {
        account_type: "company",
        company_name: name.trim(),
      });
      onConverted();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la cuenta.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-8">
        <div className="mx-auto w-fit rounded-2xl bg-emerald-500/15 p-4 text-emerald-300">
          <Building2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-bold">
          Connect It es para empresas
        </h1>
        <p className="mt-2 text-center text-sm text-slate-400">
          {me.email} es una cuenta personal de Connect Do. Si representas a una
          empresa, conviértela aquí (también se puede volver a personal desde la
          app).
        </p>

        <div className="mt-6 space-y-3">
          <Input
            label="Nombre de la empresa"
            placeholder="Ej.: Tech SV"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {error && <p className="text-sm text-rose-300">{error}</p>}
          <Button
            className="w-full"
            loading={saving}
            disabled={name.trim().length < 2}
            onClick={convert}
          >
            Convertir en cuenta de empresa
          </Button>
          <Button className="w-full" variant="ghost" onClick={logout}>
            <LogOut className="h-4 w-4" /> Usar otra cuenta
          </Button>
        </div>
      </div>
    </main>
  );
}
