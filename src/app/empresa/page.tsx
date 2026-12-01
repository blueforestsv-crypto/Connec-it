"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { BadgeCheck, ImageUp } from "lucide-react";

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
import { uploadImage } from "@/lib/upload";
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
  const [photo, setPhoto] = useState(profile.profile_image_base64 ?? profile.avatar_url ?? null);
  const [uploading, setUploading] = useState<number | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function changeLogo(file: File) {
    try {
      setError("");
      setUploading(0);
      const uploaded = await uploadImage(file, "avatar", setUploading);
      // El servidor la guarda como foto de perfil (la ven la app y el chat).
      await apiPatch("/profiles/me", { avatar_url: uploaded.url });
      setPhoto(uploaded.url);
      reload(); // el logo del menú lateral
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar el logo.");
    } finally {
      setUploading(null);
    }
  }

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

  const verification = account.company_verified
    ? "verified"
    : account.verification_requested
      ? "requested"
      : "none";

  return (
    <>
      <PageHeader
        title="Perfil de la empresa"
        description="Es lo que ven los estudiantes en tu página de Connect Do y junto a cada vacante."
        actions={
          <Button loading={saving} disabled={form.company_name.trim().length < 2} onClick={save}>
            Guardar cambios
          </Button>
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} />
        </div>
      )}
      {saved && (
        <div className="mb-4">
          <Notice tone="go">Cambios guardados.</Notice>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_18.75rem] [&>*]:min-w-0">
        <Card className="divide-y divide-line">
          <Row title="Identidad" hint="El nombre aparece en el feed, el chat y tus vacantes.">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <Avatar name={form.company_name || me.first_name} photo={photo} size={72} />
                {uploading !== null && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-night/60 font-mono text-[0.75rem] text-white">
                    {Math.round(uploading * 100)}%
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={uploading !== null}
                  onClick={() => fileInput.current?.click()}
                >
                  <ImageUp className="h-3.5 w-3.5" />
                  {uploading !== null ? "Subiendo…" : photo ? "Cambiar logo" : "Subir logo"}
                </Button>
                <p className="mt-1.5 text-[0.75rem] leading-5 text-subtle">
                  JPG, PNG o WebP. Es la foto de perfil de la cuenta: se ve en la app, el chat
                  y tus vacantes.
                </p>
              </div>
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) changeLogo(file);
                }}
              />
            </div>
            <Input
              label="Nombre de la empresa"
              value={form.company_name}
              onChange={(e) => set("company_name")(e.target.value)}
            />
          </Row>
          <Row title="Datos" hint="Ayudan a los estudiantes a conocerte.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Sector"
                placeholder="Tecnología, banca, salud…"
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
                placeholder="San Salvador"
                value={form.company_location}
                onChange={(e) => set("company_location")(e.target.value)}
              />
              <Input
                label="Sitio web"
                placeholder="empresa.com"
                value={form.company_website}
                onChange={(e) => set("company_website")(e.target.value)}
              />
            </div>
          </Row>
          <Row title="Sobre la empresa" hint="Qué hacen y qué buscan en el talento joven.">
            <Textarea
              hint={`${form.bio.length}/500`}
              maxLength={500}
              rows={5}
              value={form.bio}
              onChange={(e) => set("bio")(e.target.value)}
            />
          </Row>
        </Card>

        <Card className="h-fit p-5">
          <h2 className="flex items-center gap-1.5 text-[0.875rem] font-semibold">
            Verificación
            {verification === "verified" && <BadgeCheck className="h-4 w-4 text-brand" />}
          </h2>
          {verification === "verified" ? (
            <p className="mt-2 text-[0.875rem] leading-6 text-muted">
              Tu empresa está verificada: los estudiantes ven la insignia azul junto
              a tu nombre.
            </p>
          ) : verification === "requested" ? (
            <p className="mt-2 text-[0.875rem] leading-6 text-muted">
              Solicitud enviada. El equipo de Connect Do la revisará pronto.
            </p>
          ) : (
            <>
              <p className="mt-2 text-[0.875rem] leading-6 text-muted">
                La insignia azul genera confianza. Para pedirla necesitas
                descripción, sitio web y logo.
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
          {verification !== "verified" && (
            <p className="mt-3 text-[0.75rem] text-subtle">
              Si cambias el nombre, la verificación se vuelve a revisar.
            </p>
          )}
        </Card>
      </div>
    </>
  );
}

function Row({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 px-6 py-6 md:grid-cols-[12.5rem_1fr]">
      <div>
        <h2 className="text-[0.875rem] font-semibold">{title}</h2>
        <p className="mt-1 text-[0.8125rem] leading-5 text-muted">{hint}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
