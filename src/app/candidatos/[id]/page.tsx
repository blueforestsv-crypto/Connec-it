"use client";

import { useParams } from "next/navigation";
import { ExternalLink, FileText, Lock, Mail, MessageSquare, Phone } from "lucide-react";

import { ApplicantList, openCv } from "@/components/applicants";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Avatar,
  BackLink,
  Button,
  ButtonLink,
  Card,
  ErrorBox,
  Notice,
  Pill,
  Skeleton,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import type { Application, ProfileEntry, PublicProfile } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function CandidatoPage() {
  return (
    <DashboardLayout>
      <Candidato />
    </DashboardLayout>
  );
}

const KINDS: Record<string, string> = {
  experience: "Experiencia",
  education: "Formación",
  certification: "Certificaciones",
  project: "Proyectos",
  language: "Idiomas",
  volunteer: "Voluntariado",
};

function period(entry: ProfileEntry) {
  const fmt = (d?: string | null) =>
    d ? new Date(d).toLocaleDateString("es-SV", { month: "short", year: "numeric" }) : "";
  const start = fmt(entry.start_date);
  const end = entry.is_current ? "actualidad" : fmt(entry.end_date);
  return [start, end].filter(Boolean).join(" – ");
}

function Candidato() {
  const { id } = useParams<{ id: string }>();
  const { data, setData, error, reload } = useResource(async () => {
    const [profile, received] = await Promise.all([
      apiGet<PublicProfile>(`/profiles/${id}`),
      apiGet<Application[]>("/applications/received"),
    ]);
    return { profile, applications: received.filter((a) => a.student_id === id) };
  }, id);
  const profile = data?.profile ?? null;
  const applications = data?.applications ?? [];

  if (error && !profile) return <ErrorBox message={error} onRetry={reload} />;

  if (!profile) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  const name = `${profile.first_name} ${profile.last_name}`.trim();
  const grouped = Object.keys(KINDS)
    .map((kind) => ({ kind, items: profile.entries.filter((e) => e.kind === kind) }))
    .filter((group) => group.items.length > 0);
  const canMessage = profile.contact_status === "accepted" || profile.accepts_messages;
  const skills =
    profile.skill_details.length > 0
      ? profile.skill_details
      : profile.skills.map((s) => ({ name: s, count: 0 }));

  return (
    <>
      <div className="mb-3">
        <BackLink href="/candidatos">Buscar talento</BackLink>
      </div>

      <header className="mb-8 flex flex-col gap-5 md:flex-row md:items-center">
        <Avatar
          name={name}
          photo={profile.profile_image_base64 ?? profile.avatar_url}
          size={76}
        />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[2.375rem] leading-[1.05]">{name}</h1>
          <p className="mt-1 text-[0.9375rem] text-muted">
            {profile.headline ||
              [profile.career, profile.university].filter(Boolean).join(" · ")}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="flex items-center gap-1.5 hover:text-ink">
                <Mail className="h-3.5 w-3.5" /> {profile.email}
              </a>
            )}
            {profile.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" /> {profile.phone}
              </span>
            )}
            {profile.portfolio_url && (
              <a
                href={profile.portfolio_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 hover:text-ink"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Portafolio
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {profile.has_cv && (
            <Button variant="secondary" onClick={() => openCv(profile.user_id)}>
              <FileText className="h-4 w-4" /> Ver CV
            </Button>
          )}
          {canMessage && (
            <ButtonLink href={`/mensajes?contacto=${profile.user_id}`}>
              <MessageSquare className="h-4 w-4" /> Escribir
            </ButtonLink>
          )}
        </div>
      </header>

      {profile.limited && (
        <div className="mb-6">
          <Notice tone="warn">
            <span className="inline-flex items-center gap-2">
              <Lock className="h-4 w-4" /> Perfil privado: solo sus contactos ven su
              información completa.
            </span>
          </Notice>
        </div>
      )}

      {applications.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 font-display text-[1.5rem]">Sus postulaciones a tu empresa</h2>
          <ApplicantList
            applications={applications}
            onChange={(updated) =>
              setData(
                (d) =>
                  d && {
                    ...d,
                    applications: d.applications.map((a) => (a.id === updated.id ? updated : a)),
                  }
              )
            }
          />
        </section>
      )}

      {!canMessage && applications.length === 0 && !profile.limited && (
        <p className="mb-6 text-[0.8125rem] text-muted">
          Para escribirle, invítala a postularse a una de tus vacantes; así podrás
          contactarla desde Postulaciones.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_17.5rem] [&>*]:min-w-0">
        <Card className="divide-y divide-line">
          {profile.bio && (
            <section className="px-6 py-5">
              <h2 className="mb-2 text-[0.8125rem] font-medium text-muted">Sobre mí</h2>
              <p className="whitespace-pre-line text-[0.875rem] leading-6">{profile.bio}</p>
            </section>
          )}
          {grouped.map(({ kind, items }) => (
            <section key={kind} className="px-6 py-5">
              <h2 className="mb-3 text-[0.8125rem] font-medium text-muted">{KINDS[kind]}</h2>
              <ol className="space-y-4">
                {items.map((entry) => (
                  <li key={entry.id} className="grid gap-1 sm:grid-cols-[8.75rem_1fr] sm:gap-4">
                    <p className="text-[0.8125rem] text-subtle">{period(entry)}</p>
                    <div>
                      <p className="text-[0.875rem] font-medium">{entry.title}</p>
                      {entry.organization && (
                        <p className="text-[0.8125rem] text-muted">{entry.organization}</p>
                      )}
                      {entry.description && (
                        <p className="mt-1 whitespace-pre-line text-[0.875rem] leading-6 text-muted">
                          {entry.description}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          {!profile.bio && grouped.length === 0 && (
            <p className="px-6 py-8 text-center text-[0.875rem] text-muted">
              {profile.limited
                ? "La trayectoria es visible solo para sus contactos."
                : "Esta persona aún no ha llenado su trayectoria."}
            </p>
          )}
        </Card>

        <div className="space-y-6">
          {(profile.badges ?? []).length > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 text-[0.8125rem] font-medium text-muted">Retos ganados</h2>
              <ul className="space-y-2.5">
                {profile.badges!.map((badge) => (
                  <li key={`${badge.title}${badge.date}`} className="flex gap-2.5 text-[0.875rem]">
                    <span>🏆</span>
                    <span>
                      {badge.title}
                      <span className="block text-[0.75rem] text-subtle">{badge.company}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card className="p-5">
            <h2 className="mb-3 text-[0.8125rem] font-medium text-muted">Estudios</h2>
            <dl className="space-y-2 text-[0.875rem]">
              {[
                ["Carrera", profile.career],
                ["Universidad", profile.university],
                ["Nivel", profile.academic_level],
                ["Ciclo", profile.academic_cycle],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[0.75rem] text-subtle">{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
          </Card>

          {skills.length > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 text-[0.8125rem] font-medium text-muted">Habilidades</h2>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <Pill key={skill.name} tone={skill.count > 0 ? "go" : "neutral"}>
                    {skill.name}
                    {skill.count > 0 && <span className="tabular opacity-70">{skill.count}</span>}
                  </Pill>
                ))}
              </div>
              {skills.some((s) => s.count > 0) && (
                <p className="mt-3 text-[0.75rem] text-subtle">
                  El número es cuántos contactos validaron la habilidad.
                </p>
              )}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
