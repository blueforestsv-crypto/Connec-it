"use client";

import Link from "next/link";
import { Plus, Sparkles } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  ButtonLink,
  Card,
  ErrorBox,
  Notice,
  PageHeader,
  SectionTitle,
  Skeleton,
  StatStrip,
  StatusBadge,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import {
  OFFER_TYPES,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_STYLES,
  timeAgo,
} from "@/lib/format";
import type { CompanyDashboard } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <Dashboard />
    </DashboardLayout>
  );
}

function today() {
  const text = new Date().toLocaleDateString("es-SV", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Dashboard() {
  const { data, error, reload } = useResource(() =>
    apiGet<CompanyDashboard>("/company/dashboard")
  );

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;

  if (!data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-28" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  const { totals } = data;
  const toReview = totals.by_status.new ?? 0;
  const open = data.offers.filter((o) => !o.is_closed);
  const totalApplicants = Math.max(1, totals.applicants);

  return (
    <>
      <PageHeader
        title="Resumen"
        description={`${today()} · ${
          toReview > 0
            ? `Tienes ${toReview} ${toReview === 1 ? "postulación nueva" : "postulaciones nuevas"} por revisar.`
            : "No hay postulaciones pendientes de revisar."
        }`}
        actions={
          <>
          <ButtonLink href="/descubrir" variant="secondary">
            <Sparkles className="h-4 w-4" /> Cartas de hoy
          </ButtonLink>
          <ButtonLink href="/vacantes/nueva">
            <Plus className="h-4 w-4" /> Nueva vacante
          </ButtonLink>
          </>
        }
      />

      {(totals.overdue ?? 0) > 0 && (
        <div className="mb-5">
          <Notice tone="warn">
            {totals.overdue === 1
              ? "1 postulación pasó"
              : `${totals.overdue} postulaciones pasaron`}{" "}
            el plazo que prometiste.{" "}
            <Link href="/postulaciones" className="font-medium underline">
              Responder ahora
            </Link>
          </Notice>
        </div>
      )}

      {(totals.challenges_to_judge ?? 0) > 0 && (
        <div className="mb-5">
          <Notice tone="go">
            🏆{" "}
            {totals.challenges_to_judge === 1
              ? "Un reto terminó y espera"
              : `${totals.challenges_to_judge} retos terminaron y esperan`}{" "}
            ganadores.{" "}
            <Link href="/retos" className="font-medium underline">
              Elegir ahora
            </Link>
          </Notice>
        </div>
      )}

      {!data.company_verified && (
        <p className="mb-5 text-[0.8125rem] text-muted">
          Tu empresa aún no está verificada.{" "}
          <Link href="/empresa" className="font-medium text-brand hover:underline">
            Completa el perfil y pide la verificación
          </Link>{" "}
          para mostrar la insignia azul.
        </p>
      )}

      <StatStrip
        items={[
          {
            label: "Vacantes abiertas",
            value: totals.open_offers,
            hint: totals.closed_offers
              ? `${totals.closed_offers} ${totals.closed_offers === 1 ? "cerrada" : "cerradas"}`
              : undefined,
          },
          { label: "Postulantes", value: totals.applicants, hint: "En todas tus vacantes" },
          { label: "Nuevos esta semana", value: totals.new_last_7_days },
          { label: "Vistas a tu perfil", value: totals.profile_views_7_days, hint: "Últimos 7 días" },
        ]}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <Card>
          <SectionTitle
            action={
              <Link href="/vacantes" className="text-[0.8125rem] text-brand hover:underline">
                Ver todas
              </Link>
            }
          >
            Vacantes abiertas
          </SectionTitle>
          {open.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-[0.875rem] text-muted">No tienes vacantes abiertas.</p>
              <Link
                href="/vacantes/nueva"
                className="mt-2 inline-block text-[0.875rem] font-medium text-brand hover:underline"
              >
                Publicar la primera
              </Link>
            </div>
          ) : (
            <ul>
              {open.slice(0, 6).map((offer) => (
                <li key={offer.id} className="border-b border-line last:border-0">
                  <Link
                    href={`/vacantes/${offer.id}`}
                    className="flex items-center gap-4 px-5 py-3 hover:bg-canvas"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.875rem] font-medium">{offer.title}</p>
                      <p className="text-[0.75rem] text-subtle">
                        {OFFER_TYPES[offer.type] ?? offer.type} · {timeAgo(offer.created_at)}
                      </p>
                    </div>
                    {offer.new_applicants > 0 && (
                      <span className="tabular rounded bg-brand-soft px-1.5 py-0.5 text-[0.75rem] font-medium text-brand">
                        {offer.new_applicants} {offer.new_applicants === 1 ? "nueva" : "nuevas"}
                      </span>
                    )}
                    <span className="tabular w-24 text-right text-[0.8125rem] text-muted">
                      {offer.applicants} {offer.applicants === 1 ? "postulante" : "postulantes"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <SectionTitle
            action={
              <Link href="/pipeline" className="text-[0.8125rem] text-brand hover:underline">
                Abrir pipeline
              </Link>
            }
          >
            Por etapa
          </SectionTitle>
          <div className="px-5 py-4">
            {/* Una sola barra: cuánto pesa cada etapa. */}
            <div className="flex h-2.5 overflow-hidden rounded-full bg-sunken">
              {STATUS_ORDER.map((status) => {
                const count = totals.by_status[status] ?? 0;
                return count ? (
                  <div
                    key={status}
                    className={STATUS_STYLES[status].dot}
                    style={{ width: `${(count / totalApplicants) * 100}%` }}
                  />
                ) : null;
              })}
            </div>
            <ul className="mt-4 space-y-2">
              {STATUS_ORDER.map((status) => (
                <li key={status} className="flex items-center gap-2.5 text-[0.875rem]">
                  <span className={`h-2 w-2 rounded-full ${STATUS_STYLES[status].dot}`} />
                  <span className="flex-1 text-muted">{STATUS_LABELS[status]}</span>
                  <span className="tabular font-medium">{totals.by_status[status] ?? 0}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <SectionTitle
          action={
            <Link href="/postulaciones" className="text-[0.8125rem] text-brand hover:underline">
              Ver postulaciones
            </Link>
          }
        >
          Actividad reciente
        </SectionTitle>
        {data.recent.length === 0 ? (
          <p className="px-5 py-8 text-center text-[0.875rem] text-muted">
            Cuando alguien se postule a tus vacantes, aparecerá aquí.
          </p>
        ) : (
          <ol className="px-5 py-2">
            {data.recent.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-1 border-b border-line py-3 last:border-0 sm:flex-row sm:items-center sm:gap-4"
              >
                <p className="min-w-0 flex-1 text-[0.875rem] text-muted">
                  <Link
                    href={`/candidatos/${item.student_id}`}
                    className="font-medium text-ink hover:underline"
                  >
                    {item.student_name}
                  </Link>{" "}
                  se postuló a{" "}
                  <Link
                    href={`/vacantes/${item.publication_id}`}
                    className="text-ink hover:underline"
                  >
                    {item.publication_title}
                  </Link>
                </p>
                <div className="flex items-center gap-3">
                  <StatusBadge status={item.status} />
                  <span className="w-28 whitespace-nowrap text-right text-[0.75rem] text-subtle">
                    {timeAgo(item.created_at)}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </>
  );
}
