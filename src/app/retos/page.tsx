"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Trophy, Users } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  ButtonLink,
  Card,
  EmptyState,
  ErrorBox,
  PageHeader,
  Pill,
  Skeleton,
  Tabs,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import { challengeState, timeLeft } from "@/lib/challenges";
import type { Publication } from "@/lib/types";
import { useResource } from "@/lib/useResource";

type Filter = "active" | "finished";

export default function RetosPage() {
  return (
    <DashboardLayout>
      <Retos />
    </DashboardLayout>
  );
}

function Retos() {
  const { data, error, reload } = useResource(async () => ({
    challenges: await apiGet<Publication[]>("/publications?mine=true&type=challenge&limit=100"),
    loadedAt: Date.now(),
  }));
  const [filter, setFilter] = useState<Filter>("active");

  const all = data?.challenges ?? [];
  const active = all.filter((c) => !c.is_closed);
  const visible = filter === "active" ? active : all.filter((c) => c.is_closed);

  return (
    <>
      <PageHeader
        title="Retos"
        description="Pon a prueba el talento antes de contratar: los estudiantes resuelven tu reto y tú eliges a los mejores."
        actions={
          <ButtonLink href="/retos/nuevo">
            <Plus className="h-4 w-4" /> Nuevo reto
          </ButtonLink>
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      {!data ? (
        !error && <Skeleton className="h-64" />
      ) : all.length === 0 ? (
        <EmptyState
          title="Lanza tu primer reto"
          description="Por ejemplo: diseña un logo, propón una campaña o analiza estos datos. Verás cómo trabaja cada persona antes de leer su CV."
          action={<ButtonLink href="/retos/nuevo">Crear reto</ButtonLink>}
        />
      ) : (
        <>
          <div className="mb-4">
            <Tabs
              value={filter}
              onChange={setFilter}
              options={[
                { value: "active", label: "Activos", count: active.length },
                { value: "finished", label: "Terminados", count: all.length - active.length },
              ]}
            />
          </div>
          {visible.length === 0 ? (
            <EmptyState title="Nada por aquí" />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visible.map((challenge) => {
                const state = challengeState(challenge, data.loadedAt);
                return (
                  <li key={challenge.id}>
                    <Link href={`/retos/${challenge.id}`} className="group block h-full">
                      <Card className="flex h-full flex-col p-5 transition group-hover:border-brand/40">
                        <div className="flex items-center justify-between gap-2">
                          <Trophy className="h-6 w-6 text-[#d97706]" strokeWidth={1.75} />
                          <Pill
                            tone={state === "open" ? "go" : state === "judging" ? "warn" : "neutral"}
                          >
                            {timeLeft(challenge, data.loadedAt)}
                          </Pill>
                        </div>
                        <p className="font-display mt-3 text-[1.125rem] leading-snug group-hover:text-brand">
                          {challenge.title}
                        </p>
                        <p className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-5 text-muted">
                          {challenge.description}
                        </p>
                        <div className="mt-auto flex items-center gap-4 pt-4 text-[0.8125rem] text-muted">
                          <span className="flex items-center gap-1.5">
                            <Users className="h-4 w-4" strokeWidth={1.75} />
                            {challenge.participants_count === 1
                              ? "1 participante"
                              : `${challenge.participants_count ?? 0} participantes`}
                          </span>
                          {challenge.prize && <span className="truncate">🎁 {challenge.prize}</span>}
                        </div>
                      </Card>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </>
  );
}
