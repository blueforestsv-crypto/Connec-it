"use client";

import { useState } from "react";
import { Bookmark, EyeOff, Send, X } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SwipeCards } from "@/components/SwipeCards";
import {
  Avatar,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorBox,
  PageHeader,
  Pill,
  Select,
  Skeleton,
  Tabs,
  cx,
} from "@/components/ui";
import { apiDelete, apiGet, apiPut } from "@/lib/api";
import { useResource } from "@/lib/useResource";

type TalentCard = {
  id: string;
  career: string | null;
  academic_level: string | null;
  skills: string[];
  entries: string[];
  badges: { title: string; company: string }[];
  match_percent: number | null;
  matched: string[];
  best_publication_id: string | null;
};

type InviteOption = { id: string; title: string; type: string };

type Discover = {
  cards: TalentCard[];
  daily_limit: number;
  remaining: number;
  options: InviteOption[];
};

type Person = {
  id: string;
  name: string;
  photo: string | null;
  career: string | null;
  university: string | null;
  skills: string[];
  decision: "saved" | "invited";
  publication_id: string | null;
  publication_title: string | null;
  responded: boolean;
};

type Decision = "passed" | "saved" | "invited";
type View = "cards" | "saved" | "invited";

/** A quién se invita: una carta (aún sin nombre) o alguien guardado. */
type Target = { id: string; name: string | null; best: string | null };

export default function DescubrirPage() {
  return (
    <DashboardLayout>
      <Descubrir />
    </DashboardLayout>
  );
}

function Descubrir() {
  const { data, setData, error, setError, reload } = useResource(async () => {
    const [deck, people] = await Promise.all([
      apiGet<Discover>("/company/discover"),
      apiGet<Person[]>("/company/discover/people"),
    ]);
    return { deck, people };
  });
  const [view, setView] = useState<View>("cards");
  const [inviting, setInviting] = useState<Target | null>(null);
  const [revealed, setRevealed] = useState<Person | null>(null);
  // Última carta que se puede devolver (una invitación no se deshace).
  const [last, setLast] = useState<TalentCard | null>(null);
  const [busy, setBusy] = useState(false);

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="mx-auto h-96 max-w-2xl" />
      </div>
    );
  }

  const { deck, people } = data;
  const top = deck.cards[0] ?? null;
  const used = deck.daily_limit - deck.remaining;
  const saved = people.filter((p) => p.decision === "saved");
  const invited = people.filter((p) => p.decision === "invited");

  function removeCard(id: string) {
    setData(
      (d) =>
        d && {
          ...d,
          deck: {
            ...d.deck,
            cards: d.deck.cards.filter((c) => c.id !== id),
            remaining: d.deck.remaining - 1,
          },
        }
    );
  }

  function putPerson(person: Person) {
    setData(
      (d) => d && { ...d, people: [person, ...d.people.filter((p) => p.id !== person.id)] }
    );
  }

  function fail(e: unknown, message: string) {
    setError(e instanceof Error ? e.message : message);
  }

  /** Pasar o guardar: la carta ya voló; si falla, se vuelve a cargar el mazo. */
  async function decide(card: TalentCard, decision: "passed" | "saved") {
    setError("");
    setRevealed(null);
    removeCard(card.id);
    setLast(null);
    try {
      const person = await apiPut<Person | null>(`/company/discover/${card.id}`, { decision });
      setLast(card);
      if (person) {
        putPerson(person);
        setRevealed(person);
      }
    } catch (e) {
      reload();
      fail(e, "No se pudo guardar.");
    }
  }

  async function invite(target: Target, publicationId: string) {
    try {
      setBusy(true);
      setError("");
      const person = await apiPut<Person>(`/company/discover/${target.id}`, {
        decision: "invited",
        publication_id: publicationId,
      });
      // Si era una carta, sale del mazo.
      if (deck.cards.some((c) => c.id === target.id)) removeCard(target.id);
      putPerson(person);
      setRevealed(person);
      setLast(null);
    } catch (e) {
      fail(e, "No se pudo enviar la invitación.");
    } finally {
      setBusy(false);
      setInviting(null);
    }
  }

  async function undo(card: TalentCard) {
    setLast(null);
    setRevealed(null);
    try {
      await apiDelete(`/company/discover/${card.id}`);
      setData(
        (d) =>
          d && {
            deck: {
              ...d.deck,
              cards: [card, ...d.deck.cards],
              remaining: d.deck.remaining + 1,
            },
            people: d.people.filter((p) => p.id !== card.id),
          }
      );
    } catch (e) {
      fail(e, "No se pudo deshacer.");
    }
  }

  async function removePerson(person: Person) {
    try {
      await apiDelete(`/company/discover/${person.id}`);
      if (last?.id === person.id) setLast(null);
      reload();
    } catch (e) {
      fail(e, "No se pudo quitar.");
    }
  }

  return (
    <>
      <PageHeader
        title="Descubrir talento"
        description={`Cada día, hasta ${deck.daily_limit} estudiantes compatibles con lo que buscas. Primero conoces lo que saben; después, quiénes son.`}
      />

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      <div className="mb-6">
        <Tabs
          value={view}
          onChange={setView}
          options={[
            { value: "cards", label: "Cartas de hoy", count: deck.cards.length },
            { value: "saved", label: "Guardados", count: saved.length },
            { value: "invited", label: "Invitados", count: invited.length },
          ]}
        />
      </div>

      {view === "cards" && (
        <>
          {revealed && <Reveal key={`${revealed.id}${revealed.decision}`} person={revealed} />}
          <SwipeCards<Decision>
            topId={top?.id ?? null}
            left={deck.cards.length}
            done={used}
            total={used + deck.cards.length}
            actions={{
              left: { value: "passed", label: "Pasar", icon: X, tone: "danger" },
              up: { value: "saved", label: "Guardar", icon: Bookmark, tone: "warn" },
              right: { value: "invited", label: "Invitar", icon: Send, tone: "go" },
            }}
            // Invitar le avisa a alguien real: antes se confirma.
            shouldFly={(value) => value !== "invited"}
            paused={inviting !== null}
            onDecide={(value, id) => {
              const card = deck.cards.find((c) => c.id === id);
              if (!card) return;
              if (value === "invited") {
                setInviting({ id, name: null, best: card.best_publication_id });
              } else {
                decide(card, value);
              }
            }}
            onUndo={last ? () => undo(last) : undefined}
            empty={
              <Card className="px-6 py-14 text-center">
                <p className="text-[2.5rem]">{deck.remaining === 0 ? "🌙" : "🔎"}</p>
                <p className="font-display mt-2 text-[1.375rem]">
                  {deck.remaining === 0 ? "¡Listo por hoy!" : "No hay más cartas por ahora"}
                </p>
                <p className="mx-auto mt-1.5 max-w-sm text-[0.875rem] leading-6 text-muted">
                  {deck.remaining === 0
                    ? "Vuelve mañana por cartas nuevas."
                    : "Ya viste a todos los que hay. Cuando se unan más estudiantes, aparecerán aquí."}
                </p>
              </Card>
            }
          >
            {top && <CardFace card={top} options={deck.options} />}
          </SwipeCards>
          {top && deck.options.length === 0 && (
            <p className="mt-5 text-center text-[0.8125rem] text-muted">
              Publica una vacante o un reto para poder invitar y ver la compatibilidad.
            </p>
          )}
        </>
      )}

      {view !== "cards" && (
        <PeopleList
          people={view === "saved" ? saved : invited}
          view={view}
          onInvite={(person) => setInviting({ id: person.id, name: person.name, best: null })}
          onRemove={removePerson}
        />
      )}

      {inviting && (
        <InviteDialog
          target={inviting}
          options={deck.options}
          busy={busy}
          onCancel={() => setInviting(null)}
          onSend={(publicationId) => invite(inviting, publicationId)}
        />
      )}
    </>
  );
}

/** La carta: lo que sabe, sin decir quién es. */
function CardFace({ card, options }: { card: TalentCard; options: InviteOption[] }) {
  const match = card.match_percent;
  const best = options.find((o) => o.id === card.best_publication_id);
  const matched = new Set(card.matched.map((s) => s.toLowerCase()));

  return (
    <div className="max-h-[60vh] min-h-72 overflow-y-auto px-6 py-6">
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-night text-go-bright">
          <EyeOff className="h-7 w-7" strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[1.375rem] leading-tight">
            {card.career ?? "Estudiante"}
          </p>
          {card.academic_level && (
            <p className="text-[0.8125rem] text-muted">{card.academic_level.split(" (")[0]}</p>
          )}
        </div>
        {match !== null && match > 0 && (
          <div className="text-center">
            <p
              className={cx(
                "tabular font-mono text-[1.75rem] font-bold leading-none",
                match >= 70 ? "text-go" : "text-brand"
              )}
            >
              {match}%
            </p>
            <p className="text-[0.6875rem] text-subtle">compatible</p>
          </div>
        )}
      </div>

      {best && (
        <p className="mt-4 rounded-md bg-brand-soft px-3 py-2 text-[0.8125rem] text-brand">
          Va bien con <strong>{best.title}</strong>
        </p>
      )}

      {card.badges.length > 0 && (
        <div className="mt-5 space-y-1.5">
          {card.badges.map((badge, i) => (
            <p key={i} className="text-[0.875rem]">
              🏆 Ganó <strong>{badge.title}</strong>{" "}
              <span className="text-muted">de {badge.company}</span>
            </p>
          ))}
        </div>
      )}

      {card.skills.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-subtle">
            Habilidades
          </p>
          <div className="flex flex-wrap gap-1.5">
            {card.skills.map((skill) => (
              <Pill key={skill} tone={matched.has(skill.toLowerCase()) ? "go" : "neutral"}>
                {skill}
              </Pill>
            ))}
          </div>
        </div>
      )}

      {card.entries.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-subtle">
            Trayectoria
          </p>
          <ul className="list-disc space-y-1 pl-5 text-[0.875rem] text-muted">
            {card.entries.map((entry, i) => (
              <li key={i}>{entry}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Al guardar o invitar, la carta se voltea y se sabe quién era. */
function Reveal({ person }: { person: Person }) {
  return (
    <div className="reveal mx-auto mb-5 max-w-2xl" role="status">
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-night px-4 py-3 text-white">
        <Avatar name={person.name} photo={person.photo} size={44} />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[0.6875rem] text-white/50">
            {person.decision === "invited" ? "Invitación enviada a…" : "Guardaste a…"}
          </p>
          <p className="truncate text-[1.0625rem] font-semibold">{person.name}</p>
          {person.university && (
            <p className="truncate text-[0.75rem] text-white/60">{person.university}</p>
          )}
        </div>
        <ButtonLink size="sm" variant="secondary" href={`/candidatos/${person.id}`}>
          Ver perfil
        </ButtonLink>
      </div>
    </div>
  );
}

function PeopleList({
  people,
  view,
  onInvite,
  onRemove,
}: {
  people: Person[];
  view: "saved" | "invited";
  onInvite: (person: Person) => void;
  onRemove: (person: Person) => void;
}) {
  if (people.length === 0) {
    return (
      <EmptyState
        title={view === "saved" ? "Aún no guardas a nadie" : "Aún no invitas a nadie"}
        description={
          view === "saved"
            ? "Las cartas que guardes quedan aquí para invitarlas cuando quieras."
            : "Cuando invites a alguien, verás aquí si se postuló."
        }
      />
    );
  }

  return (
    <ul className="space-y-2">
      {people.map((person) => (
        <li key={person.id}>
          <Card className="flex flex-wrap items-center gap-3 p-4">
            <Avatar name={person.name} photo={person.photo} size={44} />
            <div className="min-w-48 flex-1">
              <p className="font-medium">{person.name}</p>
              <p className="text-[0.8125rem] text-muted">
                {[person.career, person.university].filter(Boolean).join(" · ")}
              </p>
              {person.publication_title && (
                <p className="text-[0.75rem] text-subtle">Invitación: {person.publication_title}</p>
              )}
            </div>
            {view === "invited" &&
              (person.responded ? (
                <Pill tone="go">¡Aceptó!</Pill>
              ) : (
                <Pill tone="warn">Esperando</Pill>
              ))}
            <ButtonLink size="sm" variant="secondary" href={`/candidatos/${person.id}`}>
              Ver perfil
            </ButtonLink>
            {view === "saved" && (
              <>
                <Button size="sm" onClick={() => onInvite(person)}>
                  <Send className="h-3.5 w-3.5" /> Invitar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => onRemove(person)}>
                  Quitar
                </Button>
              </>
            )}
          </Card>
        </li>
      ))}
    </ul>
  );
}

function InviteDialog({
  target,
  options,
  busy,
  onCancel,
  onSend,
}: {
  target: Target;
  options: InviteOption[];
  busy: boolean;
  onCancel: () => void;
  onSend: (publicationId: string) => void;
}) {
  const [chosen, setChosen] = useState(target.best ?? options[0]?.id ?? "");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Invitar"
      className="fixed inset-0 z-50 flex items-center justify-center bg-night/50 p-4"
      onClick={onCancel}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
    >
      <Card className="w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-[1.25rem]">
          {target.name ? `Invitar a ${target.name}` : "Invitar a esta persona"}
        </h2>
        {options.length === 0 ? (
          <>
            <p className="mt-2 text-[0.875rem] leading-6 text-muted">
              Para invitar necesitas una vacante o un reto abierto.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={onCancel} autoFocus>
                Cancelar
              </Button>
              <ButtonLink href="/retos/nuevo" variant="secondary">
                Crear reto
              </ButtonLink>
              <ButtonLink href="/vacantes/nueva">Publicar vacante</ButtonLink>
            </div>
          </>
        ) : (
          <>
            <p className="mb-4 mt-2 text-[0.875rem] leading-6 text-muted">
              Le llegará un aviso a su teléfono y decidirá si participa. Puedes invitarla una sola
              vez.
            </p>
            <Select
              label="¿A qué?"
              value={chosen}
              onChange={(e) => setChosen(e.target.value)}
              autoFocus
            >
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.type === "challenge" ? "🏆 " : ""}
                  {option.title}
                </option>
              ))}
            </Select>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={onCancel} disabled={busy}>
                Cancelar
              </Button>
              <Button loading={busy} onClick={() => onSend(chosen)}>
                <Send className="h-4 w-4" /> Enviar invitación
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
