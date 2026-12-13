"use client";

import { useId, useRef, useState } from "react";
import { formatBR, formatLong, toISO, type DayNumber } from "@/lib/dates";
import { EVENTS, brasiliaInstant, getEvent, nextOccurrence, type EventId } from "@/lib/events";
import { formatDays, formatInt } from "@/lib/format";
import { parseTime, validateDate } from "@/lib/validation";
import {
  DateField,
  EmptyState,
  FieldError,
  Highlight,
  InputCard,
  Pills,
  ResultActions,
  ResultCard,
  ShowResultButton,
  inputClass,
  labelClass,
} from "./ui";
import { useNow, useReducedMotion } from "./useToday";

export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function CountdownBox({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-brand-dark px-2 py-3 text-center text-white sm:py-4">
      <p className="font-display text-3xl font-extrabold tabular-nums leading-none sm:text-4xl">{value}</p>
      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/75">{label}</p>
    </div>
  );
}

export function Countdown({ today, params, twoColumns }: { today: DayNumber; params: URLSearchParams; twoColumns: string }) {
  const urlEvent = getEvent(params.get("evento") ?? "")?.id;
  const urlTarget = params.get("alvo");
  // undefined = padrão; null = data personalizada.
  const [eventInput, setEventInput] = useState<EventId | null | undefined>(undefined);
  const [dateInput, setDateInput] = useState<string | null>(null);
  const [timeInput, setTimeInput] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const timeId = useId();
  const reduced = useReducedMotion();
  const now = useNow(reduced ? 60_000 : 1000);

  const eventId: EventId | null = eventInput !== undefined ? eventInput : (urlEvent ?? (urlTarget ? null : "natal"));
  const event = eventId ? getEvent(eventId) : undefined;
  const date = event ? toISO(nextOccurrence(event, today)) : (dateInput ?? urlTarget ?? toISO(today + 30));
  const time = timeInput ?? params.get("hora") ?? "";

  const dateCheck = validateDate(date, "Informe a data do evento.");
  const timeCheck = parseTime(time);
  const target = dateCheck.ok ? dateCheck.value : null;
  const hm = timeCheck.ok ? timeCheck.value : null;
  const daysLeft = target !== null ? target - today : null;
  const name = event?.name ?? "a data escolhida";

  const instant = target !== null ? brasiliaInstant(target, hm?.hours ?? 0, hm?.minutes ?? 0) : null;
  const remaining = instant !== null && now !== null ? instant - now : null;
  const parts = remaining !== null ? splitDuration(remaining) : null;
  const pad = (n: number) => String(n).padStart(2, "0");

  let headline = "";
  let label = "";
  if (daysLeft !== null) {
    if (daysLeft > 0) {
      label = `Faltam para ${event ? event.name : "a data"}`;
      headline = formatDays(daysLeft);
    } else if (daysLeft === 0) {
      label = event ? event.name : "Data escolhida";
      headline = "Hoje";
    } else {
      label = "Já se passaram";
      headline = `${formatDays(-daysLeft)} desde`;
    }
  }

  let summary: string | null = null;
  if (target !== null && daysLeft !== null) {
    const when = `${formatBR(target)}${hm ? ` às ${pad(hm.hours)}:${pad(hm.minutes)} (horário de Brasília)` : ""}`;
    summary =
      daysLeft > 0
        ? `Faltam ${formatDays(daysLeft)} para ${name} (${when}).`
        : daysLeft === 0
          ? `${event ? event.name : "A data escolhida"} é hoje (${when})!`
          : `Já se passaram ${formatDays(-daysLeft)} desde ${formatBR(target)}.`;
  }

  return (
    <div className={`grid items-start gap-4 ${twoColumns}`}>
      <InputCard
        title="Evento ou data"
        onClear={() => {
          setEventInput(null);
          setDateInput("");
          setTimeInput("");
        }}
      >
        <Pills
          label="Datas comemorativas"
          options={EVENTS.map((e) => ({ value: e.id, label: e.shortName }))}
          value={eventId}
          onSelect={(id) => {
            setEventInput(id);
          }}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField
            label="Data do evento"
            value={date}
            onChange={(value) => {
              setEventInput(null);
              setDateInput(value);
            }}
            error={dateCheck.ok ? null : dateCheck.error}
            hint={event ? `${event.name}: ${event.rule}.` : undefined}
          />
          <div>
            <label htmlFor={timeId} className={labelClass}>
              Horário (opcional, Brasília)
            </label>
            <input
              id={timeId}
              type="time"
              value={time}
              onChange={(e) => setTimeInput(e.target.value)}
              aria-invalid={timeCheck.ok ? undefined : true}
              className={inputClass}
            />
            <FieldError id={`${timeId}-erro`} message={timeCheck.ok ? null : timeCheck.error} />
          </div>
        </div>
        <ShowResultButton target={resultRef} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={
          <ResultActions
            summary={summary}
            params={{
              modo: "faltam",
              evento: eventId ?? undefined,
              alvo: eventId ? undefined : date || undefined,
              hora: time || undefined,
            }}
          />
        }
      >
        {target === null || daysLeft === null ? (
          <EmptyState
            message={
              dateCheck.ok || dateCheck.empty
                ? "Escolha um evento ou informe uma data para ver a contagem."
                : "Corrija a data do evento para ver a contagem."
            }
          />
        ) : (
          <>
            <Highlight
              label={label}
              value={headline}
              sub={
                <>
                  {formatLong(target)}
                  {hm ? ` · ${pad(hm.hours)}:${pad(hm.minutes)} (Brasília)` : ""}
                </>
              }
            />
            <div className={`mt-4 grid gap-2 ${reduced ? "grid-cols-3" : "grid-cols-4"}`} aria-hidden="true">
              <CountdownBox value={parts ? formatInt(parts.days) : "--"} label="dias" />
              <CountdownBox value={parts ? pad(parts.hours) : "--"} label="horas" />
              <CountdownBox value={parts ? pad(parts.minutes) : "--"} label="min" />
              {!reduced && <CountdownBox value={parts ? pad(parts.seconds) : "--"} label="seg" />}
            </div>
            <p className="mt-3 text-center text-sm text-muted">
              {remaining !== null && remaining <= 0
                ? "A data já chegou — a contagem regressiva terminou."
                : `Contagem até ${hm ? `${pad(hm.hours)}:${pad(hm.minutes)}` : "00:00"} do dia ${formatBR(target)}, horário de Brasília.`}
            </p>
          </>
        )}
      </ResultCard>
    </div>
  );
}
