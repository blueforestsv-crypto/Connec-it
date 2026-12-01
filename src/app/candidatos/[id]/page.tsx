"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  HeartHandshake,
  Languages,
  Lock,
  Mail,
  MessageSquare,
  Phone,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ApplicantList, openCv } from "@/components/applicants";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Avatar,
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

const KINDS: Record<string, { label: string; icon: LucideIcon }> = {
  experience: { label: "Experiencia", icon: Briefcase },
  education: { label: "Formación", icon: GraduationCap },
  certification: { label: "Certificaciones", icon: Award },
  project: { label: "Proyectos", icon: FolderGit2 },
  language: { label: "Idiomas", icon: Languages },
  volunteer: { label: "Voluntariado", icon: HeartHandshake },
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
  const setApplications = (update: (list: Application[]) => Application[]) =>
    setData((d) => d && { ...d, applications: update(d.applications) });

  if (error && !profile) return <ErrorBox message={error} onRetry={reload} />;

  if (!profile) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  const name = `${profile.first_name} ${profile.last_name}`.trim();
  const grouped = Object.keys(KINDS)
    .map((kind) => ({ kind, items: profile.entries.filter((e) => e.kind === kind) }))
    .filter((group) => group.items.length > 0);
  const canMessage = profile.contact_status === "accepted" || profile.accepts_messages;

  return (
    <>
      <Link
        href="/candidatos"
        className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Buscar talento
      </Link>

      <Card className="mb-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <Avatar name={name} photo={profile.profile_image_base64 ?? profile.avatar_url} size={88} />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold">{name}</h1>
            {profile.headline && <p className="mt-1 text-slate-300">{profile.headline}</p>}
            <p className="mt-1 text-sm text-slate-400">
              {[profile.career, profile.academic_cycle, profile.university]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="flex items-center gap-1.5 hover:text-white">
                  <Mail className="h-4 w-4" /> {profile.email}
                </a>
              )}
              {profile.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="h-4 w-4" /> {profile.phone}
                </span>
              )}
              {profile.portfolio_url && (
                <a
                  href={profile.portfolio_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 hover:text-white"
                >
                  <ExternalLink className="h-4 w-4" /> Portafolio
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
                <MessageSquare className="h-4 w-4" /> Enviar mensaje
              </ButtonLink>
            )}
          </div>
        </div>
      </Card>

      {profile.limited && (
        <div className="mb-6">
          <Notice tone="amber">
            <span className="inline-flex items-center gap-2">
              <Lock className="h-4 w-4" /> Perfil privado: solo sus contactos ven
              su información completa.
            </span>
          </Notice>
        </div>
      )}

      {applications.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-3 text-lg font-semibold">Sus postulaciones a tu empresa</h2>
          <ApplicantList
            applications={applications}
            onChange={(updated) =>
              setApplications((list) => list.map((a) => (a.id === updated.id ? updated : a)))
            }
          />
        </section>
      )}

      {!canMessage && applications.length === 0 && !profile.limited && (
        <div className="mb-6">
          <Notice>
            Para escribirle, invítala a postularse a una de tus vacantes: así
            podrás contactarla desde Postulaciones.
          </Notice>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {profile.bio && (
            <Card>
              <h2 className="mb-2 font-semibold">Sobre mí</h2>
              <p className="whitespace-pre-line text-sm leading-7 text-slate-300">
                {profile.bio}
              </p>
            </Card>
          )}

          {grouped.map(({ kind, items }) => {
            const { label, icon: Icon } = KINDS[kind];
            return (
              <Card key={kind}>
                <h2 className="mb-4 flex items-center gap-2 font-semibold">
                  <Icon className="h-5 w-5 text-emerald-400" /> {label}
                </h2>
                <ol className="space-y-4">
                  {items.map((entry) => (
                    <li key={entry.id} className="border-l-2 border-white/10 pl-4">
                      <p className="font-medium">{entry.title}</p>
                      <p className="text-sm text-slate-400">
                        {[entry.organization, period(entry)].filter(Boolean).join(" · ")}
                      </p>
                      {entry.description && (
                        <p className="mt-1 whitespace-pre-line text-sm text-slate-300">
                          {entry.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </Card>
            );
          })}

          {!profile.bio && grouped.length === 0 && !profile.limited && (
            <Card>
              <p className="text-sm text-slate-400">
                Esta persona aún no ha llenado su trayectoria.
              </p>
            </Card>
          )}
        </div>

        {(profile.skill_details.length > 0 || profile.skills.length > 0) && (
          <Card className="h-fit">
            <h2 className="mb-3 font-semibold">Habilidades</h2>
            <div className="flex flex-wrap gap-2">
              {(profile.skill_details.length > 0
                ? profile.skill_details
                : profile.skills.map((s) => ({ name: s, count: 0 }))
              ).map((skill) => (
                <Pill key={skill.name} tone={skill.count > 0 ? "emerald" : "slate"}>
                  {skill.name}
                  {skill.count > 0 && <span className="opacity-70">· {skill.count}</span>}
                </Pill>
              ))}
            </div>
            {profile.skill_details.some((s) => s.count > 0) && (
              <p className="mt-3 text-xs text-slate-500">
                El número indica cuántos contactos validaron la habilidad.
              </p>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
