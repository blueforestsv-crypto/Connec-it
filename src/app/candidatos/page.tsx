"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { Search } from "lucide-react";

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
  const hasFilters = Object.values(applied).some((v) => v.trim());

  return (
    <>
      <PageHeader
        title="Buscar talento"
        description="Estudiantes y recién graduados con perfil público en Connect Do. Los perfiles privados no aparecen."
      />

      <Card className="mb-5 p-4">
        <form
          onSubmit={submit}
          className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr_auto] xl:items-end [&>*]:min-w-0"
        >
          <Input
            label="Nombre o palabra clave"
            placeholder="Flutter, diseño, Ana…"
            value={filters.q}
            onChange={(e) => set("q")(e.target.value)}
          />
          <Input
            label="Carrera"
            placeholder="Sistemas"
            value={filters.career}
            onChange={(e) => set("career")(e.target.value)}
          />
          <Input
            label="Universidad"
            placeholder="UES"
            value={filters.university}
            onChange={(e) => set("university")(e.target.value)}
          />
          <Input
            label="Habilidad"
            placeholder="Python"
            value={filters.skill}
            onChange={(e) => set("skill")(e.target.value)}
          />
          <Button type="submit" loading={loading} className="h-[2.375rem]">
            <Search className="h-4 w-4" /> Buscar
          </Button>
        </form>
      </Card>

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={() => search(filters)} />
        </div>
      )}

      {!results ? (
        <Skeleton className="h-80" />
      ) : results.length === 0 ? (
        <EmptyState
          title="Nadie coincide con la búsqueda"
          description="Prueba con menos filtros o con otra palabra."
          action={
            hasFilters && (
              <Button
                variant="secondary"
                onClick={() => {
                  setFilters(EMPTY);
                  search(EMPTY);
                }}
              >
                Quitar filtros
              </Button>
            )
          }
        />
      ) : (
        <>
          <p className="mb-2 text-[0.8125rem] text-muted">
            {results.length} {results.length === 1 ? "persona" : "personas"}
            {hasFilters && (
              <button
                onClick={() => {
                  setFilters(EMPTY);
                  search(EMPTY);
                }}
                className="ml-2 text-brand hover:underline"
              >
                Quitar filtros
              </button>
            )}
          </p>
          <Card>
            <ul>
              {results.map((person) => (
                <li key={person.id} className="border-b border-line last:border-0">
                  <Link
                    href={`/candidatos/${person.id}`}
                    className="flex flex-col gap-3 px-5 py-4 hover:bg-canvas/70 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar name={person.name} photo={person.photo} size={40} />
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-[0.875rem] font-medium">
                          {person.name}
                          {person.has_applied && <Pill tone="go">Se postuló</Pill>}
                        </p>
                        <p className="truncate text-[0.8125rem] text-muted">
                          {[person.career, person.university].filter(Boolean).join(" · ") ||
                            person.headline ||
                            "Estudiante"}
                        </p>
                      </div>
                    </div>
                    {person.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 sm:max-w-[45%] sm:justify-end">
                        {person.skills.slice(0, 4).map((skill) => (
                          <Pill key={skill}>{skill}</Pill>
                        ))}
                        {person.skills.length > 4 && <Pill>+{person.skills.length - 4}</Pill>}
                      </div>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </>
  );
}
