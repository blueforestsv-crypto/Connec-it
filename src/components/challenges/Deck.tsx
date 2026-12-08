"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { Check, Minus, Undo2, X } from "lucide-react";

import { WorkAuthor, WorkBody } from "@/components/challenges/WorkView";
import { Button, Card, cx } from "@/components/ui";
import { PILES } from "@/lib/challenges";
import type { Pile, Work } from "@/lib/challenges";

const SWIPE = 120; // px para que cuente como decisión
const FLY_MS = 220;

const STYLE: Record<Pile, { icon: typeof Check; button: string; stamp: string }> = {
  no: {
    icon: X,
    button: "border-danger/30 text-danger hover:bg-danger-soft",
    stamp: "border-danger text-danger -rotate-12",
  },
  maybe: {
    icon: Minus,
    button: "border-warn/30 text-warn hover:bg-warn-soft",
    stamp: "border-warn text-warn",
  },
  finalist: {
    icon: Check,
    button: "border-go/30 text-go hover:bg-go-soft",
    stamp: "border-go text-go rotate-12",
  },
};

/** Hacia dónde sale volando la carta. */
const EXIT: Record<Pile, string> = {
  no: "translate(-120%, 6%) rotate(-14deg)",
  maybe: "translate(0, -70%) scale(0.9)",
  finalist: "translate(120%, 6%) rotate(14deg)",
};

/**
 * Mazo de trabajos: una carta a la vez. Se decide arrastrándola a los lados,
 * con los botones o con las flechas del teclado.
 */
export function Deck({
  works,
  aliases,
  blind,
  onClassify,
}: {
  works: Work[];
  aliases: Map<string, string>;
  blind: boolean;
  onClassify: (work: Work, pile: Pile | null) => void;
}) {
  const pending = works.filter((w) => w.pile === null);
  const top = pending[0];
  const done = works.length - pending.length;

  const [drag, setDrag] = useState<number | null>(null);
  const [leaving, setLeaving] = useState<{ id: string; pile: Pile } | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const start = useRef<{ x: number; y: number } | null>(null);

  function decide(pile: Pile) {
    if (!top || leaving) return;
    setDrag(null);
    setLeaving({ id: top.id, pile });
    window.setTimeout(() => {
      setLeaving(null);
      setHistory((h) => [...h, top.id]);
      onClassify(top, pile);
    }, FLY_MS);
  }

  const last = works.find((w) => w.id === history.at(-1) && w.pile !== null);

  function undo() {
    if (!last || leaving) return;
    setHistory((h) => h.slice(0, -1));
    onClassify(last, null);
  }

  // El teclado siempre usa la carta actual.
  const keyboard = useRef<(event: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyboard.current = (event) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select") || event.ctrlKey || event.metaKey) return;
      const pile = { ArrowLeft: "no", ArrowUp: "maybe", ArrowRight: "finalist" }[event.key];
      if (pile && top) {
        event.preventDefault();
        decide(pile as Pile);
      } else if (event.key.toLowerCase() === "z") {
        undo();
      }
    };
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => keyboard.current(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    // Los enlaces y botones de la carta siguen funcionando.
    if (event.button !== 0 || (event.target as HTMLElement).closest("a, button")) return;
    start.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!start.current) return;
    const x = event.clientX - start.current.x;
    const y = event.clientY - start.current.y;
    if (drag === null) {
      if (Math.abs(x) < 8) return;
      if (Math.abs(y) > Math.abs(x)) return void (start.current = null);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDrag(x);
  }

  function onPointerEnd(cancelled: boolean) {
    const x = drag ?? 0;
    start.current = null;
    if (!cancelled && Math.abs(x) >= SWIPE) decide(x > 0 ? "finalist" : "no");
    else setDrag(null);
  }

  const hint: Pile | null =
    leaving?.pile ?? (drag !== null && Math.abs(drag) > 40 ? (drag > 0 ? "finalist" : "no") : null);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand to-go-bright transition-[width] duration-300"
            style={{ width: `${works.length ? (done / works.length) * 100 : 0}%` }}
          />
        </div>
        <span className="tabular font-mono text-[0.75rem] text-muted">
          {done}/{works.length}
        </span>
        <Button size="sm" variant="ghost" onClick={undo} disabled={!last} title="Deshacer (Z)">
          <Undo2 className="h-3.5 w-3.5" /> Deshacer
        </Button>
      </div>

      {!top ? (
        <Card className="px-6 py-14 text-center">
          <p className="text-[2.5rem]">🎉</p>
          <p className="font-display mt-2 text-[1.375rem]">¡Mazo completo!</p>
          <p className="mt-1.5 text-[0.875rem] text-muted">
            Ya viste todos los trabajos. Míralos en el tablero para comparar.
          </p>
        </Card>
      ) : (
        <>
          <div className="relative">
            {/* Las cartas que siguen asoman detrás. */}
            {pending.length > 2 && (
              <Card className="absolute inset-x-6 -bottom-4 h-24 opacity-60" aria-hidden />
            )}
            {pending.length > 1 && (
              <Card className="absolute inset-x-3 -bottom-2 h-24 opacity-80" aria-hidden />
            )}
            <div
              key={top.id}
              data-testid="deck-card"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => onPointerEnd(false)}
              onPointerCancel={() => onPointerEnd(true)}
              className={cx(
                "relative cursor-grab touch-pan-y active:cursor-grabbing",
                drag !== null && "select-none"
              )}
              style={{
                transform: leaving
                  ? EXIT[leaving.pile]
                  : drag !== null
                    ? `translateX(${drag}px) rotate(${drag / 30}deg)`
                    : undefined,
                opacity: leaving ? 0 : 1,
                transition: drag !== null ? "none" : `transform ${FLY_MS}ms, opacity ${FLY_MS}ms`,
              }}
            >
              <Card className="relative overflow-hidden shadow-[0_18px_40px_-24px_rgba(11,26,51,0.45)]">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand to-go-bright" />
                <div className="border-b border-line px-6 py-4">
                  <WorkAuthor work={top} alias={aliases.get(top.id) ?? ""} blind={blind} />
                </div>
                <div className="max-h-[55vh] min-h-56 overflow-y-auto px-6 py-5">
                  <WorkBody work={top} blind={blind} />
                </div>
                {hint && (
                  <span
                    className={cx(
                      "pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 rounded-lg border-4 bg-white/85 px-4 py-1 font-mono text-[1.5rem] font-bold uppercase",
                      STYLE[hint].stamp
                    )}
                  >
                    {PILES.find((p) => p.value === hint)!.label}
                  </span>
                )}
              </Card>
            </div>
          </div>

          <div className="mt-9 grid grid-cols-3 gap-3">
            {PILES.map((pile) => {
              const Icon = STYLE[pile.value].icon;
              return (
                <button
                  key={pile.value}
                  onClick={() => decide(pile.value)}
                  className={cx(
                    "flex flex-col items-center gap-1 rounded-lg border-2 bg-surface px-2 py-3 text-[0.875rem] font-semibold transition-colors",
                    STYLE[pile.value].button
                  )}
                >
                  <Icon className="h-6 w-6" strokeWidth={2.5} />
                  {pile.label}
                  <kbd className="hidden font-mono text-[0.6875rem] font-normal text-subtle sm:block">
                    tecla {pile.key}
                  </kbd>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
