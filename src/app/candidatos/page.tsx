"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { GraduationCap, Search, Users } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  ErrorBox,
  Input,
  PageHeader,
  Pill,
  Skeleton,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import type { TalentCard } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function CandidatosPage() {
  return (
    <DashboardLayout>
      <Talento />
    </DashboardLayout>
  );
}

const EMPTY = { q: "", career: "", university: "", skill: "" };

function Talento() {
  // "filters" es lo que se escribe; "applied", lo que se buscó.
  const [filters, setFilters] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const { data: results, error, loading, reload } = useResource(() => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(applied)) {
      if (value.trim()) params.set(key, value.trim());
    }
    return apiGet<TalentCard[]>(`/company/talent?${params}`);
  }, JSON.stringify(applied));

  function search(values: typeof EMPTY) {
    // Misma búsqueda: se repite; otra: cambia la clave y se pide sola.
    if (JSON.stringify(values) === JSON.stringify(applied)) reload();
    else setApplied(values);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    search(filters);
  }

  const set = (key: keyof typeof EMPTY) => (value: string) =>
    setFilters((f) => ({ ...f, [key]: value }));

  return (
    <>
      <PageHeader
        eyebrow="Talento"
        title="Buscar talento"
        description="Estudiantes y recién graduados con perfil público en Connect Do. Los perfiles privados no aparecen."
      />

      <Card className="mb-6">
        <form onSubmit={submit} className="grid gap-3 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto] xl:items-end">
          <Input
            label="Nombre o palabra clave"
            placeholder="Ej.: Flutter, diseño, Ana…"
            value={filters.q}
            onChange={(e) => set("q")(e.target.value)}
          />
          <Input
            label="Carrera"
            placeholder="Ej.: Sistemas"
            value={filters.career}
            onChange={(e) => set("career")(e.target.value)}
          />
          <Input
            label="Universidad"
            placeholder="Ej.: UES"
            value={filters.university}
            onChange={(e) => set("university")(e.target.value)}
          />
          <Input
            label="Habilidad"
            placeholder="Ej.: Python"
            value={filters.skill}
            onChange={(e) => set("skill")(e.target.value)}
          />
          <div className="flex gap-2">
            <Button type="submit" loading={loading}>
              <Search className="h-4 w-4" /> Buscar
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setFilters(EMPTY);
                search(EMPTY);
              }}
            >
              Limpiar
            </Button>
          </div>
        </form>
      </Card>

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={() => search(filters)} />
        </div>
      )}

      {!results ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="Nadie coincide con la búsqueda"
          description="Prueba con menos filtros o con otra palabra."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((person) => (
            <Link key={person.id} href={`/candidatos/${person.id}`}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:border-emerald-500/40">
                <div className="flex items-start gap-3">
                  <Avatar name={person.name} photo={person.photo} size={52} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{person.name}</p>
                    <p className="line-clamp-2 text-sm text-slate-400">
                      {person.headline || person.career || "Estudiante"}
                    </p>
                  </div>
                  {person.has_applied && <Pill tone="emerald">Postulado</Pill>}
                </div>
                {(person.career || person.university) && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                    <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {[person.career, person.university].filter(Boolean).join(" · ")}
                    </span>
                  </p>
                )}
                {person.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {person.skills.slice(0, 5).map((skill) => (
                      <Pill key={skill}>{skill}</Pill>
                    ))}
                    {person.skills.length > 5 && (
                      <Pill>+{person.skills.length - 5}</Pill>
                    )}
                  </div>
                )}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
