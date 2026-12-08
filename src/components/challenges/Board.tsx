"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";

import { WorkAuthor, WorkBody } from "@/components/challenges/WorkView";
import { Button, Card, cx } from "@/components/ui";
import { MAX_WINNERS, PILES } from "@/lib/challenges";
import type { Pile, Work } from "@/lib/challenges";

const COLUMNS: { value: Pile | null; label: string; dot: string }[] = [
  { value: null, label: "Sin revisar", dot: "bg-subtle" },
  { value: "finalist", label: "Finalistas", dot: "bg-go-bright" },
  { value: "maybe", label: "Tal vez", dot: "bg-[#e08a00]" },
  { value: "no", label: "Descartados", dot: "bg-danger" },
];

/** Todos los trabajos por montón; se arrastran de uno a otro. */
export function Board({
  works,
  aliases,
  blind,
  onClassify,
  onOpen,
}: {
  works: Work[];
  aliases: Map<string, string>;
  blind: boolean;
  onClassify: (work: Work, pile: Pile | null) => void;
  onOpen: (work: Work) => void;
}) {
  const [over, setOver] = useState<string | null>(null);

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((column) => {
        const cards = works.filter((w) => w.pile === column.value);
        return (
          <section
            key={column.label}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(column.label);
            }}
            onDragLeave={() => setOver((s) => (s === column.label ? null : s))}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              const work = works.find((w) => w.id === e.dataTransfer.getData("text/plain"));
              if (work && work.pile !== column.value) onClassify(work, column.value);
            }}
            className={cx(
              "flex min-h-40 flex-col rounded-lg bg-sunken/70 p-2 transition-colors xl:min-h-80",
              over === column.label && "bg-brand-soft ring-1 ring-brand/30"
            )}
          >
            <header className="flex items-center gap-2 px-2 pb-2 pt-1">
              <span className={cx("h-2 w-2 rounded-full", column.dot)} />
              <h2 className="text-[0.8125rem] font-semibold">{column.label}</h2>
              <span className="tabular ml-auto text-[0.75rem] text-subtle">{cards.length}</span>
            </header>
            <div className="flex flex-1 flex-col gap-1.5">
              {cards.map((work) => (
                <article
                  key={work.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", work.id);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnd={() => setOver(null)}
                  className="cursor-grab rounded-md border border-line bg-surface p-3 transition hover:border-line-strong active:cursor-grabbing"
                >
                  <button onClick={() => onOpen(work)} className="block w-full text-left">
                    <WorkAuthor work={work} alias={aliases.get(work.id) ?? ""} blind={blind} size={28} />
                    <p className="mt-2 line-clamp-3 break-words text-[0.8125rem] leading-5 text-muted">
                      {work.text}
                    </p>
                  </button>
                  {/* Para mover sin arrastrar (pantallas táctiles). */}
                  <select
                    aria-label="Montón"
                    value={work.pile ?? ""}
                    onChange={(e) => onClassify(work, (e.target.value || null) as Pile | null)}
                    className="mt-2 cursor-pointer rounded-full bg-sunken px-2 py-0.5 text-[0.75rem] text-muted outline-none focus:ring-2 focus:ring-brand/20"
                  >
                    <option value="">Sin revisar</option>
                    {PILES.map((pile) => (
                      <option key={pile.value} value={pile.value}>
                        {pile.plural}
                      </option>
                    ))}
                  </select>
                </article>
              ))}
              {cards.length === 0 && (
                <p className="flex min-h-16 flex-1 items-center justify-center rounded-md border border-dashed border-line-strong text-[0.75rem] text-subtle">
                  Suelta aquí
                </p>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Podio: hasta 3 ganadores elegidos entre los trabajos. */
export function Podium({
  works,
  chosen,
  aliases,
  blind,
  saving,
  onToggle,
  onFinish,
}: {
  works: Work[];
  chosen: string[];
  aliases: Map<string, string>;
  blind: boolean;
  saving: boolean;
  onToggle: (id: string) => void;
  onFinish: () => void;
}) {
  // Primero los finalistas; si no hay, los que no se descartaron.
  const finalists = works.filter((w) => w.pile === "finalist");
  const candidates = finalists.length > 0 ? finalists : works.filter((w) => w.pile !== "no");
  const full = chosen.length >= MAX_WINNERS;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_20rem] [&>*]:min-w-0">
      <div className="space-y-3">
        {candidates.length === 0 && (
          <Card className="px-6 py-10 text-center text-[0.875rem] text-muted">
            No hay trabajos para elegir. Puedes terminar el reto sin ganadores.
          </Card>
        )}
        {candidates.map((work) => {
          const picked = chosen.includes(work.id);
          return (
            <Card key={work.id} className={cx("p-5", picked && "ring-2 ring-go-bright")}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <WorkAuthor work={work} alias={aliases.get(work.id) ?? ""} blind={blind} />
                <Button
                  size="sm"
                  variant={picked ? "primary" : "secondary"}
                  disabled={saving || (!picked && full)}
                  onClick={() => onToggle(work.id)}
                >
                  <Trophy className="h-3.5 w-3.5" /> {picked ? "En el podio" : "Al podio"}
                </Button>
              </div>
              <WorkBody work={work} blind={blind} />
            </Card>
          );
        })}
      </div>

      <div className="h-fit rounded-lg bg-night p-5 text-white xl:sticky xl:top-8">
        <p className="font-mono text-[0.75rem] uppercase tracking-[0.1em] text-white/50">Podio</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {Array.from({ length: MAX_WINNERS }, (_, i) => {
            const work = works.find((w) => w.id === chosen[i]);
            return (
              <div
                key={i}
                className={cx(
                  "flex h-32 flex-col items-center justify-center gap-2 rounded-md px-1 text-center text-[0.75rem]",
                  work ? "bg-night-2 ring-1 ring-go-bright" : "border border-dashed border-night-line text-white/35"
                )}
              >
                <Trophy className={cx("h-6 w-6", work && "text-[#ffb020]")} strokeWidth={1.75} />
                <span className="line-clamp-2 break-words">
                  {work ? (blind ? aliases.get(work.id) : work.student_name) : "Libre"}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[0.8125rem] leading-5 text-white/60">
          Cada ganador recibe la insignia de tu empresa en su perfil. Al confirmar, avisamos a
          todos y no se puede cambiar.
        </p>
        <Button className="mt-4 w-full" loading={saving} onClick={onFinish}>
          {chosen.length === 0 ? "Terminar sin ganadores" : "Revelar ganadores"}
        </Button>
      </div>
    </div>
  );
}
