"use client";

import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Eye, EyeOff, MessageSquare, Trophy, X } from "lucide-react";

import { Board, Podium } from "@/components/challenges/Board";
import { Deck } from "@/components/challenges/Deck";
import { WorkAuthor, WorkBody } from "@/components/challenges/WorkView";
import { ImageGrid } from "@/components/ImagePicker";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  BackLink,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorBox,
  Notice,
  PageHeader,
  Pill,
  Skeleton,
  Tabs,
} from "@/components/ui";
import { apiGet, apiPatch, apiPost } from "@/lib/api";
import { MAX_WINNERS, challengeState, timeLeft } from "@/lib/challenges";
import type { Pile, Work } from "@/lib/challenges";
import { shortDate } from "@/lib/format";
import type { Publication } from "@/lib/types";
import { cloudinaryThumb } from "@/lib/upload";
import { useResource } from "@/lib/useResource";

type View = "deck" | "board" | "podium" | "info";

export default function RetoPage() {
  return (
    <DashboardLayout>
      <Reto />
    </DashboardLayout>
  );
}

function Reto() {
  const { id } = useParams<{ id: string }>();
  const { data, setData, error, setError, reload } = useResource(async () => {
    const [{ publication }, works] = await Promise.all([
      apiGet<{ publication: Publication }>(`/challenges/${id}`),
      apiGet<Work[]>(`/challenges/${id}/submissions`),
    ]);
    // Orden fijo y sin relación con quién llegó primero.
    works.sort((a, b) => a.id.localeCompare(b.id));
    return { challenge: publication, works, loadedAt: Date.now() };
  }, id);

  const [view, setView] = useState<View>("deck");
  const [blind, setBlind] = useState(true);
  const [open, setOpen] = useState<Work | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const works = data?.works;
  const aliases = useMemo(
    () => new Map((works ?? []).map((work, i) => [work.id, `Participante ${i + 1}`])),
    [works]
  );

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;

  if (!data || !works) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-96" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const { challenge } = data;
  const state = challengeState(challenge, data.loadedAt);
  const current: View = view === "podium" && state !== "judging" ? "deck" : view;
  // Un descartado no puede seguir en el podio.
  const chosen = picked.filter((pid) => works.some((w) => w.id === pid && w.pile !== "no"));

  function replace(work: Work) {
    setData((d) => d && { ...d, works: d.works.map((w) => (w.id === work.id ? work : w)) });
  }

  async function classify(work: Work, pile: Pile | null) {
    // Se mueve al instante; si el servidor falla, vuelve a su lugar.
    replace({ ...work, pile });
    try {
      await apiPatch(`/challenges/${id}/submissions/${work.id}`, { pile });
    } catch (e) {
      replace(work);
      setError(e instanceof Error ? e.message : "No se pudo guardar.");
    }
  }

  async function finish() {
    const question =
      chosen.length === 0
        ? "¿Terminar el reto sin ganadores? No se podrá cambiar."
        : `¿Confirmar ${chosen.length === 1 ? "1 ganador" : `${chosen.length} ganadores`}? Avisaremos a todos y no se podrá cambiar.`;
    if (!window.confirm(question)) return;
    try {
      setSaving(true);
      setError("");
      await apiPost(`/challenges/${id}/finish`, { winner_ids: chosen });
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar el resultado.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        back={<BackLink href="/retos">Retos</BackLink>}
        title={challenge.title}
        description={[
          state === "finished"
            ? `Terminó el ${shortDate(challenge.deadline_at)}`
            : `Cierra el ${shortDate(challenge.deadline_at)}`,
          challenge.prize && `Premio: ${challenge.prize}`,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <Pill tone={state === "open" ? "go" : state === "judging" ? "warn" : "neutral"}>
            {timeLeft(challenge, data.loadedAt)}
          </Pill>
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      {state === "finished" ? (
        <Result challenge={challenge} works={works} aliases={aliases} onOpen={setOpen} />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Tabs
              value={current}
              onChange={setView}
              options={[
                { value: "deck", label: "Cartas", count: works.filter((w) => !w.pile).length },
                { value: "board", label: "Tablero", count: works.length },
                ...(state === "judging"
                  ? [{ value: "podium" as const, label: "Podio", count: chosen.length }]
                  : []),
                { value: "info", label: "El reto" },
              ]}
            />
            {current !== "info" && works.length > 0 && (
              <Button
                size="sm"
                variant="secondary"
                aria-pressed={blind}
                onClick={() => setBlind((b) => !b)}
                title="Evalúa el trabajo sin saber de quién es"
              >
                {blind ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {blind ? "A ciegas" : "Con nombres"}
              </Button>
            )}
          </div>

          {state === "open" && current !== "info" && works.length > 0 && (
            <div className="mb-6">
              <Notice>
                Puedes ir clasificando. Si alguien corrige su trabajo, volverá al mazo. Elegirás
                ganadores cuando termine el plazo.
              </Notice>
            </div>
          )}

          {current === "info" ? (
            <Info challenge={challenge} />
          ) : works.length === 0 && state === "open" ? (
            <EmptyState
              title="Aún nadie participa"
              description="Tu reto ya aparece en el inicio de Connect Do. Compártelo con universidades y en tus redes."
            />
          ) : current === "podium" ? (
            <Podium
              works={works}
              chosen={chosen}
              aliases={aliases}
              blind={blind}
              saving={saving}
              onToggle={(workId) =>
                setPicked(
                  chosen.includes(workId)
                    ? chosen.filter((c) => c !== workId)
                    : [...chosen, workId].slice(0, MAX_WINNERS)
                )
              }
              onFinish={finish}
            />
          ) : current === "board" ? (
            <Board
              works={works}
              aliases={aliases}
              blind={blind}
              onClassify={classify}
              onOpen={setOpen}
            />
          ) : (
            <>
              <Deck works={works} aliases={aliases} blind={blind} onClassify={classify} />
              {works.every((w) => w.pile) && (
                <div className="mt-5 flex justify-center">
                  <Button onClick={() => setView(state === "judging" ? "podium" : "board")}>
                    {state === "judging" ? "Ir al podio" : "Ver el tablero"}
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {open && (
        <WorkDialog
          work={open}
          alias={aliases.get(open.id) ?? ""}
          blind={blind && state !== "finished"}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

function Info({ challenge }: { challenge: Publication }) {
  const images = (challenge.media_items ?? []).flatMap((m) =>
    m.type === "image" && m.url ? [cloudinaryThumb(m.url, 900)] : []
  );
  return (
    <Card className="max-w-3xl space-y-4 p-6">
      {images.length > 0 && <ImageGrid urls={images} />}
      <p className="whitespace-pre-line text-[0.9375rem] leading-7">{challenge.description}</p>
      {(challenge.skills ?? []).length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {challenge.skills!.map((skill) => (
            <Pill key={skill} tone="brand">
              {skill}
            </Pill>
          ))}
        </div>
      )}
    </Card>
  );
}

/** Reto terminado: ganadores revelados y otros prospectos. */
function Result({
  challenge,
  works,
  aliases,
  onOpen,
}: {
  challenge: Publication;
  works: Work[];
  aliases: Map<string, string>;
  onOpen: (work: Work) => void;
}) {
  const winners = works.filter((w) => w.is_winner);
  const groups = [
    { title: "Otros finalistas", list: works.filter((w) => !w.is_winner && w.pile === "finalist") },
    { title: "Tal vez", list: works.filter((w) => !w.is_winner && w.pile === "maybe") },
    { title: "Los demás", list: works.filter((w) => !w.is_winner && (!w.pile || w.pile === "no")) },
  ];

  return (
    <div className="space-y-8">
      {winners.length === 0 ? (
        <Notice>El reto terminó sin ganadores.</Notice>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {winners.map((work, i) => (
            <div key={work.id} className="reveal" style={{ animationDelay: `${i * 350}ms` }}>
              <div className="relative h-full overflow-hidden rounded-lg bg-night p-6 text-center text-white">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#ffb020] to-go-bright" />
                <Trophy className="mx-auto h-10 w-10 text-[#ffb020]" strokeWidth={1.5} />
                <p className="mt-3 font-mono text-[0.75rem] text-white/45">{aliases.get(work.id)} es…</p>
                <p className="font-display mt-1 text-[1.5rem] leading-tight">{work.student_name}</p>
                <p className="mt-1 text-[0.8125rem] text-white/60">
                  {[work.career, work.university].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => onOpen(work)}>
                    Ver trabajo
                  </Button>
                  <ButtonLink size="sm" href={`/mensajes?contacto=${work.student_id}`}>
                    <MessageSquare className="h-3.5 w-3.5" /> Escribir
                  </ButtonLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {groups
        .filter((group) => group.list.length > 0)
        .map((group) => (
          <section key={group.title}>
            <h2 className="font-display mb-3 text-[1.25rem]">{group.title}</h2>
            <ul className="space-y-2">
              {group.list.map((work) => (
                <li key={work.id}>
                  <Card className="flex flex-wrap items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <WorkAuthor work={work} alias="" blind={false} />
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => onOpen(work)}>
                      Ver trabajo
                    </Button>
                    <ButtonLink size="sm" variant="ghost" href={`/candidatos/${work.student_id}`}>
                      Perfil
                    </ButtonLink>
                    <ButtonLink
                      size="sm"
                      variant="secondary"
                      href={`/mensajes?contacto=${work.student_id}`}
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> Escribir
                    </ButtonLink>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        ))}

      <section>
        <h2 className="font-display mb-3 text-[1.25rem]">El reto</h2>
        <Info challenge={challenge} />
      </section>
    </div>
  );
}

function WorkDialog({
  work,
  alias,
  blind,
  onClose,
}: {
  work: Work;
  alias: string;
  blind: boolean;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trabajo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-night/50 p-4"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <Card
        className="flex max-h-[85vh] w-full max-w-2xl flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
          <WorkAuthor work={work} alias={alias} blind={blind} />
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Cerrar" autoFocus>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="overflow-y-auto px-6 py-5">
          <WorkBody work={work} blind={blind} />
        </div>
      </Card>
    </div>
  );
}
