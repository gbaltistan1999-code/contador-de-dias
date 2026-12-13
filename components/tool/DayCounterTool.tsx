"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Baby, Cake, Gavel, CalendarPlus, CalendarRange, CalendarSearch, Hourglass, type LucideIcon } from "lucide-react";
import type { DayNumber } from "@/lib/dates";
import type { AddType } from "@/lib/calculations";
import { AddDays } from "./AddDays";
import { AgeCalculator } from "./AgeCalculator";
import { BetweenDates, type BetweenVariant } from "./BetweenDates";
import { Countdown } from "./Countdown";
import { DeadlineCalculator } from "./DeadlineCalculator";
import { PregnancyCalculator } from "./PregnancyCalculator";
import { WeekdayFinder } from "./WeekdayFinder";
import { TodayFacts } from "./TodayFacts";
import { PrivacyLine } from "./ui";
import { useSearch, useToday } from "./useToday";

export type ToolMode = "entre" | "somar" | "faltam" | "dia" | "idade" | "gravidez" | "prazos";

const TAB_META: Record<ToolMode, { icon: LucideIcon; short: string; full: string; fullUteis?: string }> = {
  entre: { icon: CalendarRange, short: "Diferença", full: "Diferença entre datas", fullUteis: "Dias úteis entre datas" },
  somar: { icon: CalendarPlus, short: "Adicionar", full: "Adicionar dias", fullUteis: "Adicionar dias úteis" },
  faltam: { icon: Hourglass, short: "Faltam", full: "Quantos dias faltam" },
  dia: { icon: CalendarSearch, short: "Dia", full: "Dia da semana" },
  idade: { icon: Cake, short: "Idade", full: "Calcular idade" },
  gravidez: { icon: Baby, short: "Gravidez", full: "Semanas de gravidez" },
  prazos: { icon: Gavel, short: "Prazos", full: "Calculadora de prazos" },
};

export interface DayCounterToolProps {
  buildDay: DayNumber;
  modes?: ToolMode[];
  defaultMode?: ToolMode;
  variant?: BetweenVariant;
  addDefaultType?: AddType;
  /** Conteúdo extra da barra lateral (ex.: cartão de atalhos). */
  sidebarExtra?: ReactNode;
  showSidebar?: boolean;
}

export function DayCounterTool({
  buildDay,
  modes = ["entre", "somar", "faltam"],
  defaultMode,
  variant = "padrao",
  addDefaultType,
  sidebarExtra,
  showSidebar = true,
}: DayCounterToolProps) {
  const today = useToday(buildDay);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const [modeInput, setMode] = useState<ToolMode | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const urlMode = params.get("modo") as ToolMode | null;
  const mode: ToolMode = modeInput ?? (urlMode && modes.includes(urlMode) ? urlMode : (defaultMode ?? modes[0]));

  const select = (next: ToolMode, focus = false) => {
    setMode(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const index = modes.indexOf(mode);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + 1) % modes.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + modes.length) % modes.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = modes.length - 1;
    if (next === null) return;
    e.preventDefault();
    select(modes[next], true);
  };

  // Cartão de entrada em cima e resultado em largura total embaixo: mais fácil de usar do que dois cartões estreitos lado a lado.
  const twoColumns = "";

  const panels: Record<ToolMode, ReactNode> = {
    entre: <BetweenDates today={today} params={params} variant={variant} twoColumns={twoColumns} />,
    somar: (
      <AddDays
        today={today}
        params={params}
        defaultType={addDefaultType ?? (variant === "uteis" ? "uteis" : "corridos")}
        twoColumns={twoColumns}
      />
    ),
    faltam: <Countdown today={today} params={params} twoColumns={twoColumns} />,
    dia: <WeekdayFinder today={today} params={params} twoColumns={twoColumns} />,
    idade: <AgeCalculator today={today} params={params} twoColumns={twoColumns} />,
    gravidez: <PregnancyCalculator today={today} params={params} twoColumns={twoColumns} />,
    prazos: <DeadlineCalculator today={today} params={params} twoColumns={twoColumns} />,
  };

  return (
    <div id="contador" className="relative rounded-3xl bg-tool-bg p-3 shadow-soft sm:p-6">
      <div className={showSidebar ? "grid gap-4 lg:grid-cols-[1fr_18rem] lg:gap-6" : ""}>
        <div className="min-w-0">
          {modes.length > 1 && (
            <div
              role="tablist"
              aria-label="Modo do contador"
              className="mb-4 grid gap-1 rounded-2xl bg-white p-1.5 shadow-soft"
              style={{ gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))` }}
            >
              {modes.map((m) => {
                const meta = TAB_META[m];
                const Icon = meta.icon;
                const active = m === mode;
                return (
                  <button
                    key={m}
                    ref={(el) => {
                      tabRefs.current[m] = el;
                    }}
                    id={`tab-${m}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`painel-${m}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(m)}
                    onKeyDown={onKeyDown}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition sm:text-[15px] ${
                      active ? "bg-accent text-white shadow-glow" : "text-ink-soft hover:bg-field hover:text-ink"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">{meta.short}</span>
                    <span className="hidden sm:inline">{variant === "uteis" && meta.fullUteis ? meta.fullUteis : meta.full}</span>
                  </button>
                );
              })}
            </div>
          )}

          {modes.map((m) => (
            <div
              key={m}
              id={`painel-${m}`}
              role={modes.length > 1 ? "tabpanel" : undefined}
              aria-labelledby={modes.length > 1 ? `tab-${m}` : undefined}
              hidden={m !== mode}
            >
              {panels[m]}
            </div>
          ))}
          <PrivacyLine />
        </div>

        {showSidebar && (
          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start" aria-label="Informações rápidas">
            <TodayFacts buildDay={buildDay} />
            {sidebarExtra}
          </aside>
        )}
      </div>
    </div>
  );
}
