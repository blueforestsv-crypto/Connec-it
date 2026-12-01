"use client";

import { useState } from "react";
import { BadgeCheck, Clock, ShieldCheck } from "lucide-react";

import { DashboardLayout, useCompany } from "@/components/layout/DashboardLayout";
import {
  Avatar,
  Button,
  Card,
  ErrorBox,
  Input,
  Notice,
  PageHeader,
  Select,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { apiGet, apiPatch, apiPost, apiPut } from "@/lib/api";
import { COMPANY_SIZES } from "@/lib/format";
import type { MyProfile } from "@/lib/types";
import { useResource } from "@/lib/useResource";

type AccountType = {
  account_type: string;
  company_verified: boolean;
  verification_requested: boolean;
};

export default function EmpresaPage() {
  return (
    <DashboardLayout>
      <Empresa />
    </DashboardLayout>
  );
}

type Loaded = { profile: MyProfile; account: AccountType };

function Empresa() {
  const { me } = useCompany();
  const { data, error, reload } = useResource<Loaded>(async () => {
    const [profile, account] = await Promise.all([
      apiGet<MyProfile>("/profiles/me"),
      apiGet<AccountType>("/auth/account-type"),
    ]);
    return { profile, account };
  });

  if (!data) {
    return error ? (
      <ErrorBox message={error} onRetry={reload} />
    ) : (
      <div className="space-y-4">
        <Skeleton className="h-16 w-72" />
        <Skeleton className="h-96" />
      </div>
    );
  }
  return <EmpresaForm initial={data} fallbackName={me.first_name} />;
}

function EmpresaForm({
  initial,
  fallbackName,
}: {
  initial: Loaded;
  fallbackName: string;
}) {
  const { me, reload } = useCompany();
  const { profile } = initial;
  const [form, setForm] = useState({
    company_name: profile.company_name ?? fallbackName,
    company_sector: profile.company_sector ?? "",
    company_size: profile.company_size ?? "",
    company_website: profile.company_website ?? "",
    company_location: profile.company_location ?? "",
    bio: profile.bio ?? "",
  });
  const [account, setAccount] = useState<AccountType>(initial.account);
  const [saving, setSaving] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const set = (key: keyof typeof form) => (value: string) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: value }));
  };

  async function save() {
    try {
      setSaving(true);
      setError("");
      setAccount(
        await apiPut<AccountType>("/auth/account-type", {
          account_type: "company",
          company_name: form.company_name.trim(),
          company_sector: form.company_sector.trim() || null,
          company_size: form.company_size || null,
          company_website: form.company_website.trim() || null,
          company_location: form.company_location.trim() || null,
        })
      );
      await apiPatch("/profiles/me", { bio: form.bio.trim() || null });
      setSaved(true);
      reload(); // El nombre del menú lateral.
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  }

  async function requestVerification() {
    try {
      setRequesting(true);
      setError("");
      setAccount(await apiPost<AccountType>("/companies/verification-request", {}));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar la solicitud.");
    } finally {
      setRequesting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Mi empresa"
        title="Perfil de la empresa"
        description="Es lo que ven los estudiantes en tu página de Connect Do y en cada vacante."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Card className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Nombre de la empresa"
              value={form.company_name}
              onChange={(e) => set("company_name")(e.target.value)}
            />
            <Input
              label="Sector"
              placeholder="Ej.: Tecnología, Banca, Salud"
              value={form.company_sector}
              onChange={(e) => set("company_sector")(e.target.value)}
            />
            <Select
              label="Tamaño"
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
            <Input
              label="Ubicación"
              placeholder="Ej.: San Salvador"
              value={form.company_location}
              onChange={(e) => set("company_location")(e.target.value)}
            />
          </div>
          <Input
            label="Sitio web"
            placeholder="empresa.com"
            value={form.company_website}
            onChange={(e) => set("company_website")(e.target.value)}
          />
          <Textarea
            label="Sobre la empresa"
            hint={`${form.bio.length}/500`}
            maxLength={500}
            rows={5}
            placeholder="¿Qué hacen? ¿Qué buscan en el talento joven?"
            value={form.bio}
            onChange={(e) => set("bio")(e.target.value)}
          />

          {error && <ErrorBox message={error} />}
          {saved && <Notice>Cambios guardados.</Notice>}

          <div className="flex justify-end border-t border-white/5 pt-5">
            <Button
              loading={saving}
              disabled={form.company_name.trim().length < 2}
              onClick={save}
            >
              Guardar cambios
            </Button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-3">
              <Avatar name={form.company_name || me.first_name} size={56} />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 truncate font-semibold">
                  {form.company_name || me.first_name}
                  {account.company_verified && (
                    <BadgeCheck className="h-4 w-4 shrink-0 text-sky-400" />
                  )}
                </p>
                <p className="truncate text-sm text-slate-400">
                  {[form.company_sector, form.company_location].filter(Boolean).join(" · ") ||
                    "Empresa"}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              El logo es la foto de perfil de la cuenta; se cambia desde la app
              Connect Do.
            </p>
          </Card>

          <Card>
            <h2 className="mb-2 flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-5 w-5 text-sky-400" /> Verificación
            </h2>
            {account.company_verified ? (
              <p className="text-sm text-slate-300">
                Tu empresa está verificada: los estudiantes ven la insignia azul
                junto a tu nombre.
              </p>
            ) : account.verification_requested ? (
              <p className="flex items-start gap-2 text-sm text-amber-200">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" /> Solicitud enviada.
                El equipo de Connect Do la revisará pronto.
              </p>
            ) : (
              <>
                <p className="text-sm text-slate-400">
                  La insignia de verificada genera confianza en los estudiantes.
                  Completa el perfil (sobre todo el sitio web) antes de pedirla.
                </p>
                <Button
                  className="mt-4 w-full"
                  variant="secondary"
                  loading={requesting}
                  onClick={requestVerification}
                >
                  Pedir verificación
                </Button>
              </>
            )}
            {!account.company_verified && (
              <p className="mt-3 text-xs text-slate-500">
                Si cambias el nombre de la empresa, la verificación se vuelve a
                revisar.
              </p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
