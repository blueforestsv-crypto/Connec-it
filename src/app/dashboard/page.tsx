"use client";

import Link from "next/link";
import {
  Briefcase,
  Eye,
  FilePlus2,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  ButtonLink,
  Card,
  EmptyState,
  ErrorBox,
  Notice,
  PageHeader,
  Pill,
  Skeleton,
  StatCard,
  StatusBadge,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import { OFFER_TYPES, STATUS_LABELS, STATUS_ORDER, timeAgo } from "@/lib/format";
import type { CompanyDashboard } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <Dashboard />
    </DashboardLayout>
  );
}

function Dashboard() {
  const { data, error, reload } = useResource(() =>
    apiGet<CompanyDashboard>("/company/dashboard")
  );

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;

  if (!data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-80" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const { totals } = data;
  const maxStatus = Math.max(1, ...STATUS_ORDER.map((s) => totals.by_status[s] ?? 0));

  return (
    <>
      <PageHeader
        eyebrow="Panel"
        title={`Hola, ${data.company_name}`}
        description="Así va tu búsqueda de talento en Connect Do."
        actions={
          <ButtonLink href="/vacantes/nueva">
            <FilePlus2 className="h-4 w-4" /> Publicar vacante
          </ButtonLink>
        }
      />

      {!data.company_verified && (
        <div className="mb-6">
          <Notice tone="amber">
            Tu empresa aún no está verificada. Las empresas verificadas muestran
            una insignia y generan más confianza.{" "}
            <Link href="/empresa" className="font-semibold underline">
              Pedir verificación
            </Link>
          </Notice>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Vacantes abiertas"
          value={totals.open_offers}
          hint={`${totals.closed_offers} cerradas`}
          icon={<Briefcase className="h-5 w-5" />}
        />
        <StatCard
          label="Postulantes"
          value={totals.applicants}
          hint="En todas tus vacantes"
          icon={<Users className="h-5 w-5" />}
          tone="sky"
        />
        <StatCard
          label="Nuevos esta semana"
          value={totals.new_last_7_days}
          hint="Últimos 7 días"
          icon={<UserPlus className="h-5 w-5" />}
          tone="violet"
        />
        <StatCard
          label="Vistas a tu perfil"
          value={totals.profile_views_7_days}
          hint="Últimos 7 días"
          icon={<Eye className="h-5 w-5" />}
          tone="amber"
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Tus vacantes</h2>
            <Link href="/vacantes" className="text-sm text-emerald-400 hover:underline">
              Ver todas
            </Link>
          </div>
          {data.offers.length === 0 ? (
            <EmptyState
              title="Aún no publicas vacantes"
              description="Publica una oferta y aparecerá en la sección Empleos de Connect Do."
              action={<ButtonLink href="/vacantes/nueva">Publicar vacante</ButtonLink>}
            />
          ) : (
            <ul className="divide-y divide-white/5">
              {data.offers.slice(0, 6).map((offer) => (
                <li key={offer.id}>
                  <Link
                    href={`/vacantes/${offer.id}`}
                    className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-3 transition hover:bg-white/[0.04]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{offer.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {OFFER_TYPES[offer.type] ?? offer.type} · {timeAgo(offer.created_at)}
                      </p>
                    </div>
                    {offer.is_closed ? (
                      <Pill>Cerrada</Pill>
                    ) : offer.new_applicants > 0 ? (
                      <Pill tone="emerald">
                        <Sparkles className="h-3 w-3" /> {offer.new_applicants} nuevos
                      </Pill>
                    ) : null}
                    <p className="w-20 text-right text-sm tabular-nums text-slate-300">
                      {offer.applicants}{" "}
                      <span className="text-slate-500">postul.</span>
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Postulantes por etapa</h2>
              <Link href="/pipeline" className="text-sm text-emerald-400 hover:underline">
                Abrir pipeline
              </Link>
            </div>
            <ul className="space-y-3">
              {STATUS_ORDER.map((status) => {
                const count = totals.by_status[status] ?? 0;
                return (
                  <li key={status}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-slate-300">{STATUS_LABELS[status]}</span>
                      <span className="tabular-nums text-slate-400">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-sky-500"
                        style={{ width: `${(count / maxStatus) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <h2 className="mb-4 font-semibold">Actividad reciente</h2>
            {data.recent.length === 0 ? (
              <p className="text-sm text-slate-500">
                Cuando alguien se postule, lo verás aquí.
              </p>
            ) : (
              <ul className="space-y-3">
                {data.recent.map((item) => (
                  <li key={item.id} className="flex items-start gap-3">
                    <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">
                        <Link
                          href={`/candidatos/${item.student_id}`}
                          className="font-medium hover:underline"
                        >
                          {item.student_name}
                        </Link>{" "}
                        <span className="text-slate-400">se postuló a</span>{" "}
                        <Link
                          href={`/vacantes/${item.publication_id}`}
                          className="font-medium hover:underline"
                        >
                          {item.publication_title}
                        </Link>
                      </p>
                      <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                        {timeAgo(item.created_at)} <StatusBadge status={item.status} />
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>
    </>
  );
}
