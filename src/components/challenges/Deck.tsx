"use client";

import { useState } from "react";
import { Check, Minus, X } from "lucide-react";

import { WorkAuthor, WorkBody } from "@/components/challenges/WorkView";
import { SwipeCards } from "@/components/SwipeCards";
import { Card } from "@/components/ui";
import type { Pile, Work } from "@/lib/challenges";

/** Mazo de trabajos de un reto: una carta a la vez. */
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
  const [history, setHistory] = useState<string[]>([]);
  const last = works.find((w) => w.id === history.at(-1) && w.pile !== null);

  return (
    <SwipeCards<Pile>
      topId={top?.id ?? null}
      left={pending.length}
      done={works.length - pending.length}
      total={works.length}
      actions={{
        left: { value: "no", label: "Descartar", icon: X, tone: "danger" },
        up: { value: "maybe", label: "Tal vez", icon: Minus, tone: "warn" },
        right: { value: "finalist", label: "Finalista", icon: Check, tone: "go" },
      }}
      onDecide={(pile, id) => {
        const work = works.find((w) => w.id === id);
        if (!work) return;
        setHistory((h) => [...h, id]);
        onClassify(work, pile);
      }}
      onUndo={
        last &&
        (() => {
          setHistory((h) => h.slice(0, -1));
          onClassify(last, null);
        })
      }
      empty={
        <Card className="px-6 py-14 text-center">
          <p className="text-[2.5rem]">🎉</p>
          <p className="font-display mt-2 text-[1.375rem]">¡Mazo completo!</p>
          <p className="mt-1.5 text-[0.875rem] text-muted">
            Ya viste todos los trabajos. Míralos en el tablero para comparar.
          </p>
        </Card>
      }
    >
      {top && (
        <>
          <div className="border-b border-line px-6 py-4">
            <WorkAuthor work={top} alias={aliases.get(top.id) ?? ""} blind={blind} />
          </div>
          <div className="max-h-[55vh] min-h-56 overflow-y-auto px-6 py-5">
            <WorkBody work={top} blind={blind} />
          </div>
        </>
      )}
    </SwipeCards>
  );
}
