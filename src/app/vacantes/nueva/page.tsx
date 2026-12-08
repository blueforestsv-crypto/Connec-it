"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";

import { ImageGrid, ImagePicker, useImageUploads } from "@/components/ImagePicker";
import { DashboardLayout, useCompany } from "@/components/layout/DashboardLayout";
import {
  Avatar,
  BackLink,
  Button,
  Card,
  ErrorBox,
  Input,
  PageHeader,
  Pill,
  Select,
  Textarea,
} from "@/components/ui";
import { apiPost } from "@/lib/api";
import { MODALITIES, OFFER_TYPES } from "@/lib/format";

const MAX_IMAGES = 6; // límite del servidor por publicación
const MAX_SKILLS = 6; // también del servidor

/** "React, Git" -> ["React", "Git"], sin repetidas. */
function parseSkills(text: string) {
  const seen = new Map<string, string>();
  for (const part of text.split(/[,\n]/)) {
    const skill = part.trim().slice(0, 50);
    if (skill && !seen.has(skill.toLowerCase())) seen.set(skill.toLowerCase(), skill);
  }
  return [...seen.values()];
}

export default function NuevaVacantePage() {
  return (
    <DashboardLayout>
      <NuevaVacante />
    </DashboardLayout>
  );
}

/** Arma la descripción final con las secciones que se llenaron. */
function composeDescription(parts: {
  description: string;
  requirements: string;
  benefits: string;
}) {
  const sections = [
    parts.description.trim(),
    parts.requirements.trim() && `Requisitos:\n${parts.requirements.trim()}`,
    parts.benefits.trim() && `Beneficios:\n${parts.benefits.trim()}`,
  ];
  return sections.filter(Boolean).join("\n\n");
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 border-b border-line px-6 py-6 last:border-0 md:grid-cols-[12.5rem_1fr]">
      <div>
        <h2 className="text-[0.875rem] font-semibold">{title}</h2>
        {hint && <p className="mt-1 text-[0.8125rem] leading-5 text-muted">{hint}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function NuevaVacante() {
  const router = useRouter();
  const { me } = useCompany();

  const [title, setTitle] = useState("");
  const [type, setType] = useState("internship");
  const [modality, setModality] = useState("hybrid");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [skills, setSkills] = useState("");
  const [benefits, setBenefits] = useState("");
  const [responseDays, setResponseDays] = useState("7");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const uploads = useImageUploads(MAX_IMAGES);

  const skillList = parseSkills(skills);
  const valid =
    skillList.length <= MAX_SKILLS &&
    title.trim().length >= 3 &&
    description.trim().length >= 10 &&
    !uploads.uploading &&
    !uploads.failed;
  const fullText = composeDescription({ description, requirements, benefits });

  async function publish() {
    try {
      setSaving(true);
      setError("");
      const created = await apiPost<{ id: string }>("/publications", {
        type,
        title: title.trim(),
        description: fullText,
        location: location.trim() || null,
        modality,
        visibility: "public",
        image_url: null,
        media_items: uploads.mediaItems(),
        skills: skillList,
        response_days: responseDays ? Number(responseDays) : null,
      });
      router.push(`/vacantes/${created.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo publicar la vacante.");
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        back={<BackLink href="/vacantes">Vacantes</BackLink>}
        title="Nueva vacante"
        description="Se publica en Empleos de Connect Do y avisa a quienes tengan alertas de empleo parecidas."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_21.25rem] [&>*]:min-w-0">
        <Card>
          <Section title="El puesto" hint="Lo primero que verán los estudiantes.">
            <Input
              label="Título"
              hint={`${title.length}/120`}
              maxLength={120}
              placeholder="Ej.: Pasantía en desarrollo frontend"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <Select label="Tipo" value={type} onChange={(e) => setType(e.target.value)}>
                {Object.entries(OFFER_TYPES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              <Select
                label="Modalidad"
                value={modality}
                onChange={(e) => setModality(e.target.value)}
              >
                {Object.entries(MODALITIES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              <Input
                label="Ubicación"
                placeholder="San Salvador"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </Section>

          <Section
            title="Descripción"
            hint="Qué hará la persona y con quién trabajará."
          >
            <Textarea
              rows={6}
              placeholder="Te sumarás al equipo de producto para…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Section>

          <Section
            title="Imágenes"
            hint={`Opcionales, hasta ${MAX_IMAGES}: la oficina, el equipo o un afiche de la vacante.`}
          >
            <ImagePicker uploads={uploads} max={MAX_IMAGES} />
          </Section>

          <Section
            title="Compatibilidad y respuesta"
            hint="Cada estudiante verá qué tanto coincide con la vacante y cuándo le responderás."
          >
            <Input
              label="Habilidades que buscas"
              hint={`${skillList.length}/${MAX_SKILLS}`}
              placeholder="Separadas por comas: React, Git, Inglés"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
            {skillList.length > MAX_SKILLS && (
              <p className="text-[0.8125rem] text-danger">
                Elige las {MAX_SKILLS} más importantes.
              </p>
            )}
            <Select
              label="Plazo para responder"
              value={responseDays}
              onChange={(e) => setResponseDays(e.target.value)}
            >
              <option value="3">3 días</option>
              <option value="7">7 días</option>
              <option value="14">14 días</option>
              <option value="">Sin plazo</option>
            </Select>
            <p className="text-[0.8125rem] leading-5 text-muted">
              Responder es contactar, entrevistar, seleccionar o descartar. Tu página
              muestra qué tan seguido cumples.
            </p>
          </Section>

          <Section title="Detalles" hint="Opcionales; ayudan a recibir mejores postulaciones.">
            <Textarea
              label="Requisitos"
              rows={3}
              placeholder="Estudiante de 4.º año de Ingeniería en Sistemas"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
            />
            <Textarea
              label="Beneficios"
              rows={3}
              placeholder="Horario flexible, apoyo para tesis"
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
            />
          </Section>

          <div className="flex items-center justify-end gap-2 border-t border-line bg-canvas/60 px-6 py-4">
            {error && <div className="mr-auto"><ErrorBox message={error} /></div>}
            <Button variant="ghost" onClick={() => router.push("/vacantes")}>
              Cancelar
            </Button>
            <Button loading={saving} disabled={!valid} onClick={publish}>
              {uploads.uploading ? "Subiendo imágenes…" : "Publicar vacante"}
            </Button>
          </div>
        </Card>

        {/* Así se verá en el feed de Connect Do */}
        <div className="xl:sticky xl:top-8 xl:h-fit">
          <p className="mb-2 text-[0.8125rem] text-muted">Así se verá en Connect Do</p>
          <Card className="p-4">
            <div className="flex items-center gap-2.5">
              <Avatar name={me.first_name} size={36} />
              <div>
                <p className="text-[0.875rem] font-semibold leading-tight">{me.first_name}</p>
                <p className="text-[0.75rem] text-subtle">Ahora</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Pill tone="brand">{OFFER_TYPES[type]}</Pill>
              <Pill>{MODALITIES[modality]}</Pill>
              {location.trim() && <Pill>{location.trim()}</Pill>}
              {responseDays && <Pill>Responde en {responseDays} días</Pill>}
            </div>
            <p className="mt-3 text-[1rem] font-semibold leading-snug">
              {title.trim() || <span className="text-subtle">Título de la vacante</span>}
            </p>
            {uploads.images.length > 0 && (
              <div className="mt-3">
                <ImageGrid urls={uploads.images.map((p) => p.preview)} />
              </div>
            )}
            <p className="mt-1.5 line-clamp-[10] whitespace-pre-line text-[0.875rem] leading-6 text-muted">
              {fullText || "La descripción aparecerá aquí."}
            </p>
            {skillList.length > 0 && (
              <p className="mt-3 text-[0.8125rem] font-medium">Buscan: {skillList.join(", ")}</p>
            )}
            <div className="mt-4 rounded-md bg-brand py-2 text-center text-[0.875rem] font-medium text-white">
              Postularme
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
