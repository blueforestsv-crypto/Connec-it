"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Undo2 } from "lucide-react";

import { Button, Card, cx } from "@/components/ui";

const SWIPE = 120; // px para que cuente como decisión
const FLY_MS = 220;

type Side = "left" | "up" | "right";
type Tone = "danger" | "warn" | "go";

export type SwipeAction<T extends string> = {
  value: T;
  label: string;
  icon: LucideIcon;
  tone: Tone;
};

const TONES: Record<Tone, { button: string; stamp: string }> = {
  danger: {
    button: "border-danger/30 text-danger hover:bg-danger-soft",
    stamp: "border-danger text-danger",
  },
  warn: { button: "border-warn/30 text-warn hover:bg-warn-soft", stamp: "border-warn text-warn" },
  go: { button: "border-go/30 text-go hover:bg-go-soft", stamp: "border-go text-go" },
};

const SIDES: Record<Side, { key: string; symbol: string; exit: string; stamp: string }> = {
  left: {
    key: "ArrowLeft",
    symbol: "←",
    exit: "translate(-120%, 6%) rotate(-14deg)",
    stamp: "-rotate-12",
  },
  up: { key: "ArrowUp", symbol: "↑", exit: "translate(0, -70%) scale(0.9)", stamp: "" },
  right: {
    key: "ArrowRight",
    symbol: "→",
    exit: "translate(120%, 6%) rotate(14deg)",
    stamp: "rotate-12",
  },
};
const ORDER: Side[] = ["left", "up", "right"];

/**
 * Mazo de cartas. Se decide arrastrando la carta a los lados, con los botones
 * o con las flechas del teclado.
 */
export function SwipeCards<T extends string>({
  topId,
  left,
  done,
  total,
  actions,
  onDecide,
  shouldFly,
  onUndo,
  paused = false,
  empty,
  children,
}: {
  /** Carta de arriba (null: ya no hay). */
  topId: string | null;
  /** Cuántas cartas quedan, contando la de arriba. */
  left: number;
  done: number;
  total: number;
  actions: Record<Side, SwipeAction<T>>;
  onDecide: (value: T, id: string) => void;
  /** false: la carta se queda (p. ej. porque antes se pregunta algo). */
  shouldFly?: (value: T) => boolean;
  /** Sin valor: no hay nada que deshacer. */
  onUndo?: () => void;
  /** Con un diálogo abierto no se escucha el teclado. */
  paused?: boolean;
  empty: ReactNode;
  children: ReactNode;
}) {
  const [drag, setDrag] = useState<number | null>(null);
  const [leaving, setLeaving] = useState<Side | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  function decide(side: Side) {
    if (!topId || leaving || paused) return;
    const { value } = actions[side];
    setDrag(null);
    if (shouldFly && !shouldFly(value)) {
      onDecide(value, topId);
      return;
    }
    setLeaving(side);
    window.setTimeout(() => {
      setLeaving(null);
      onDecide(value, topId);
    }, FLY_MS);
  }

  function undo() {
    if (!leaving && !paused) onUndo?.();
  }

  // El teclado siempre usa la carta actual.
  const keyboard = useRef<(event: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyboard.current = (event) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select") || event.ctrlKey || event.metaKey) return;
      const side = ORDER.find((s) => SIDES[s].key === event.key);
      if (side && topId) {
        event.preventDefault();
        if (!event.repeat) decide(side);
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
      if (Math.abs(y) > Math.abs(x)) {
        start.current = null; // está bajando por la carta
        return;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDrag(x);
  }

  function onPointerEnd(cancelled: boolean) {
    const x = drag ?? 0;
    start.current = null;
    if (!cancelled && Math.abs(x) >= SWIPE) decide(x > 0 ? "right" : "left");
    else setDrag(null);
  }

  const hint: Side | null =
    leaving ?? (drag !== null && Math.abs(drag) > 40 ? (drag > 0 ? "right" : "left") : null);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand to-go-bright transition-[width] duration-300"
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
        <span className="tabular font-mono text-[0.75rem] text-muted">
          {done}/{total}
        </span>
        <Button size="sm" variant="ghost" onClick={undo} disabled={!onUndo} title="Deshacer (Z)">
          <Undo2 className="h-3.5 w-3.5" /> Deshacer
        </Button>
      </div>

      {!topId ? (
        empty
      ) : (
        <>
          <div className="relative">
            {/* Las cartas que siguen asoman detrás. */}
            {left > 2 && (
              <Card className="absolute inset-x-6 -bottom-4 h-24 opacity-60" aria-hidden />
            )}
            {left > 1 && (
              <Card className="absolute inset-x-3 -bottom-2 h-24 opacity-80" aria-hidden />
            )}
            <div
              key={topId}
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
                  ? SIDES[leaving].exit
                  : drag !== null
                    ? `translateX(${drag}px) rotate(${drag / 30}deg)`
                    : undefined,
                opacity: leaving ? 0 : 1,
                transition: drag !== null ? "none" : `transform ${FLY_MS}ms, opacity ${FLY_MS}ms`,
              }}
            >
              <Card className="relative overflow-hidden shadow-[0_18px_40px_-24px_rgba(11,26,51,0.45)]">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand to-go-bright" />
                {children}
                {hint && (
                  <span
                    className={cx(
                      "pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 rounded-lg border-4 bg-white/85 px-4 py-1 font-mono text-[1.5rem] font-bold uppercase",
                      TONES[actions[hint].tone].stamp,
                      SIDES[hint].stamp
                    )}
                  >
                    {actions[hint].label}
                  </span>
                )}
              </Card>
            </div>
          </div>

          <div className="mt-9 grid grid-cols-3 gap-3">
            {ORDER.map((side) => {
              const { value, label, icon: Icon, tone } = actions[side];
              return (
                <button
                  key={value}
                  onClick={() => decide(side)}
                  className={cx(
                    "flex flex-col items-center gap-1 rounded-lg border-2 bg-surface px-2 py-3 text-[0.875rem] font-semibold transition-colors",
                    TONES[tone].button
                  )}
                >
                  <Icon className="h-6 w-6" strokeWidth={2.5} />
                  {label}
                  <kbd className="hidden font-mono text-[0.6875rem] font-normal text-subtle sm:block">
                    tecla {SIDES[side].symbol}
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
