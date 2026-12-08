"use client";

import { useState } from "react";
import { CalendarPlus, Plus, X } from "lucide-react";

import { Button, Input, Label, Select, Textarea } from "@/components/ui";
import { apiPut } from "@/lib/api";
import { fullName } from "@/lib/format";
import { DURATIONS, MAX_SLOTS, MODES, toLocalInput } from "@/lib/interviews";
import type { Application } from "@/lib/types";

/** Proponer (o cambiar) los horarios de una entrevista. */
export function InterviewDialog({
  application,
  onClose,
  onSaved,
}: {
  application: Application;
  onClose: () => void;
  onSaved: (updated: Application) => void;
}) {
  const before = application.interview;
  const [limits] = useState(() => {
    const now = Date.now();
    return {
      min: toLocalInput(new Date(now)),
      max: toLocalInput(new Date(now + 89 * 86_400_000)),
    };
  });
  const [slots, setSlots] = useState([""]);
  const [duration, setDuration] = useState(before?.duration_minutes ?? 30);
  const [mode, setMode] = useState<string>(before?.mode ?? "video");
  const [place, setPlace] = useState(before?.place ?? "");
  const [note, setNote] = useState(before?.note ?? "");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    const chosen = slots.filter(Boolean);
    if (chosen.length === 0) {
      setError("Elige al menos un horario.");
      return;
    }
    if (mode === "in_person" && !place.trim()) {
      setError("Escribe la dirección de la entrevista.");
      return;
    }
    try {
      setSending(true);
      setError("");
      onSaved(
        await apiPut<Application>(`/applications/${application.id}/interview`, {
          slots: chosen.map((slot) => new Date(slot).toISOString()),
          duration_minutes: duration,
          mode,
          place,
          note,
        })
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar la propuesta.");
      setSending(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Proponer entrevista"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 sm:items-center"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <form
        className="flex max-h-full w-full max-w-lg flex-col rounded-lg border border-line bg-surface shadow-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-[1.375rem] leading-tight">
              Entrevistar a {fullName(application.student)}
            </h2>
            <p className="mt-0.5 text-[0.8125rem] text-muted">
              {before?.status === "confirmed"
                ? "Ya había confirmado: tendrá que elegir de nuevo."
                : "Propón hasta 3 horarios; elegirá uno desde su teléfono."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded p-1 text-muted hover:bg-sunken"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <Label>Horarios</Label>
            <div className="space-y-2">
              {slots.map((slot, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <Input
                      type="datetime-local"
                      aria-label={`Horario ${i + 1}`}
                      value={slot}
                      min={limits.min}
                      max={limits.max}
                      autoFocus={i === 0}
                      onChange={(e) =>
                        setSlots((list) => list.map((s, j) => (j === i ? e.target.value : s)))
                      }
                    />
                  </div>
                  {slots.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Quitar horario ${i + 1}`}
                      onClick={() => setSlots((list) => list.filter((_, j) => j !== i))}
                      className="rounded p-1.5 text-muted hover:bg-sunken"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {slots.length < MAX_SLOTS && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="mt-1.5"
                onClick={() => setSlots((list) => [...list, ""])}
              >
                <Plus className="h-3.5 w-3.5" /> Agregar otro horario
              </Button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Modalidad" value={mode} onChange={(e) => setMode(e.target.value)}>
              {Object.entries(MODES).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Select
              label="Duración"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
            >
              {DURATIONS.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes} minutos
                </option>
              ))}
            </Select>
          </div>

          <Input
            label={MODES[mode].place}
            placeholder={MODES[mode].hint}
            value={place}
            maxLength={300}
            onChange={(e) => setPlace(e.target.value)}
          />
          <Textarea
            label="Indicaciones (opcional)"
            placeholder="Con quién hablará, qué llevar, cómo prepararse…"
            value={note}
            maxLength={500}
            onChange={(e) => setNote(e.target.value)}
          />
          {error && (
            <p role="alert" className="text-[0.8125rem] text-danger">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={sending}>
            <CalendarPlus className="h-4 w-4" /> Enviar propuesta
          </Button>
        </div>
      </form>
    </div>
  );
}
