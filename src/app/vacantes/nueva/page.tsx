"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, MapPin, Monitor, Send } from "lucide-react";

import { DashboardLayout, useCompany } from "@/components/layout/DashboardLayout";
import {
  Avatar,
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
  skills: string;
  benefits: string;
}) {
  const sections = [
    parts.description.trim(),
    parts.requirements.trim() && `Requisitos:\n${parts.requirements.trim()}`,
    parts.skills.trim() && `Habilidades deseadas:\n${parts.skills.trim()}`,
    parts.benefits.trim() && `Beneficios:\n${parts.benefits.trim()}`,
  ];
  return sections.filter(Boolean).join("\n\n");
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

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const valid = title.trim().length >= 3 && description.trim().length >= 10;
  const fullText = composeDescription({ description, requirements, skills, benefits });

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
        media_items: [],
      });
      router.push(`/vacantes/${created.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo publicar la vacante.");
      setSaving(false);
    }
  }

  return (
    <>
      <Link
        href="/vacantes"
        className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Vacantes
      </Link>

      <PageHeader
        eyebrow="Nueva vacante"
        title="Publicar vacante"
        description="Se publica en Empleos de Connect Do y avisa a quienes tengan alertas de empleo parecidas."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card className="space-y-5">
          <Input
            label="Título del puesto"
            hint={`${title.length}/120`}
            maxLength={120}
            placeholder="Ej.: Pasantía en desarrollo frontend"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="grid gap-4 md:grid-cols-3">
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
              placeholder="Ej.: San Salvador"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <Textarea
            label="Descripción"
            hint="Mínimo 10 caracteres"
            rows={5}
            placeholder="¿Qué hará la persona? ¿Con qué equipo trabajará?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Textarea
            label="Requisitos"
            hint="Opcional"
            rows={3}
            placeholder="Ej.: Estudiante de 4.º año de Ingeniería en Sistemas"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Textarea
              label="Habilidades deseadas"
              hint="Opcional"
              rows={3}
              placeholder="Ej.: React, Git, inglés intermedio"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
            <Textarea
              label="Beneficios"
              hint="Opcional"
              rows={3}
              placeholder="Ej.: Horario flexible, apoyo para tesis"
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
            />
          </div>

          {error && <ErrorBox message={error} />}

          <div className="flex justify-end gap-2 border-t border-white/5 pt-5">
            <Button variant="ghost" onClick={() => router.push("/vacantes")}>
              Cancelar
            </Button>
            <Button loading={saving} disabled={!valid} onClick={publish}>
              <Send className="h-4 w-4" /> Publicar vacante
            </Button>
          </div>
        </Card>

        {/* Así se verá en Connect Do */}
        <div className="xl:sticky xl:top-6 xl:h-fit">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Vista previa en Connect Do
          </p>
          <Card className="bg-white/[0.05]">
            <div className="flex items-center gap-3">
              <Avatar name={me.first_name} size={40} />
              <div>
                <p className="text-sm font-semibold">{me.first_name}</p>
                <p className="text-xs text-slate-500">ahora</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill tone="emerald">{OFFER_TYPES[type]}</Pill>
              <Pill>
                <Monitor className="h-3 w-3" /> {MODALITIES[modality]}
              </Pill>
              {location.trim() && (
                <Pill>
                  <MapPin className="h-3 w-3" /> {location.trim()}
                </Pill>
              )}
            </div>
            <p className="mt-3 text-lg font-semibold">
              {title.trim() || "Título de la vacante"}
            </p>
            <p className="mt-2 line-clamp-[12] whitespace-pre-line text-sm leading-6 text-slate-300">
              {fullText || "La descripción aparecerá aquí."}
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
