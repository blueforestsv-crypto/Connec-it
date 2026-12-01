"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Building2 } from "lucide-react";

import { AuthShell } from "@/components/layout/AuthShell";
import { Button, ErrorBox, Input, Select } from "@/components/ui";
import {
  apiPut,
  apiUrl,
  loginCompany,
  registerAccount,
  saveSession,
  wakeUpApi,
} from "@/lib/api";
import { COMPANY_SIZES } from "@/lib/format";

export default function RegistroPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    company_name: "",
    company_sector: "",
    company_size: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    wakeUpApi();
  }, []);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const problem =
    form.company_name.trim().length < 2
      ? "Escribe el nombre de la empresa."
      : form.first_name.trim().length < 2 || form.last_name.trim().length < 2
        ? "Escribe el nombre y apellido de quien administra la cuenta."
        : form.password.length < 8
          ? "La contraseña necesita al menos 8 caracteres."
          : form.password !== form.confirm
            ? "Las contraseñas no coinciden."
            : !accepted
              ? "Acepta los términos y la política de privacidad."
              : "";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (problem) {
      setError(problem);
      return;
    }
    try {
      setSaving(true);
      setError("");
      const email = form.email.trim();
      await registerAccount({
        email,
        password: form.password,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
      });
      const session = await loginCompany(email, form.password);
      saveSession(session.access_token, session.refresh_token);
      await apiPut("/auth/account-type", {
        account_type: "company",
        company_name: form.company_name.trim(),
        company_sector: form.company_sector.trim() || null,
        company_size: form.company_size || null,
      });
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo crear la cuenta.");
      setSaving(false);
    }
  }

  return (
    <AuthShell
      title="Crea la cuenta de tu empresa"
      subtitle="Es la misma cuenta de Connect Do: con ella publicas vacantes y hablas con candidatos desde la web o desde la app."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-emerald-400 hover:underline">
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Building2 className="h-4 w-4" /> Empresa
        </p>
        <Input
          label="Nombre de la empresa"
          placeholder="Ej.: Grupo Empresarial ABC"
          value={form.company_name}
          onChange={(e) => set("company_name")(e.target.value)}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Sector"
            hint="Opcional"
            placeholder="Ej.: Tecnología"
            value={form.company_sector}
            onChange={(e) => set("company_sector")(e.target.value)}
          />
          <Select
            label="Tamaño"
            hint="Opcional"
            value={form.company_size}
            onChange={(e) => set("company_size")(e.target.value)}
          >
            <option value="">Sin especificar</option>
            {COMPANY_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} personas
              </option>
            ))}
          </Select>
        </div>

        <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Quién administra la cuenta
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nombre"
            autoComplete="given-name"
            value={form.first_name}
            onChange={(e) => set("first_name")(e.target.value)}
            required
          />
          <Input
            label="Apellido"
            autoComplete="family-name"
            value={form.last_name}
            onChange={(e) => set("last_name")(e.target.value)}
            required
          />
        </div>
        <Input
          label="Correo"
          type="email"
          autoComplete="email"
          placeholder="rrhh@empresa.com"
          value={form.email}
          onChange={(e) => set("email")(e.target.value)}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            hint="Mín. 8"
            value={form.password}
            onChange={(e) => set("password")(e.target.value)}
            required
          />
          <Input
            label="Repítela"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={(e) => set("confirm")(e.target.value)}
            required
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-400">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-emerald-500"
          />
          <span>
            Acepto los{" "}
            <a
              href={apiUrl("/terminos")}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:underline"
            >
              términos
            </a>{" "}
            y la{" "}
            <a
              href={apiUrl("/privacidad")}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-400 hover:underline"
            >
              política de privacidad
            </a>
            .
          </span>
        </label>

        {error && <ErrorBox message={error} />}

        <Button type="submit" className="w-full py-3" loading={saving}>
          Crear cuenta de empresa
        </Button>
      </form>
    </AuthShell>
  );
}
