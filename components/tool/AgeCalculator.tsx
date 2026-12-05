"use client";

import { useRef, useState } from "react";
import { formatBR, formatLong, toCivil, toISO, weekdayName, type DayNumber } from "@/lib/dates";
import { ageOn, nextMilestone } from "@/lib/age";
import { formatDays, formatInt, formatPeriod, formatWeeks, plural } from "@/lib/format";
import { validateDate } from "@/lib/validation";
import { DateField, EmptyState, Highlight, InputCard, Notice, ResultActions, ResultCard, Rows, ShowResultButton } from "./ui";

export function AgeCalculator({ today, params, twoColumns }: { today: DayNumber; params: URLSearchParams; twoColumns: string }) {
  const [birthInput, setBirthInput] = useState<string | null>(null);
  const [onInput, setOnInput] = useState<string | null>(null);
  const [showEmptyErrors, setShowEmptyErrors] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const birthValue = birthInput ?? params.get("nascimento") ?? "";
  const onParam = onInput ?? params.get("em") ?? "";
  const onValue = onParam || toISO(today);

  const birthCheck = validateDate(birthValue, "Informe a data de nascimento.");
  const onCheck = validateDate(onValue, "Informe a data do cálculo.");
  const birth = birthCheck.ok ? birthCheck.value : null;
  const on = onCheck.ok ? onCheck.value : null;
  const isToday = on === today;

  let birthError = birthCheck.ok || (birthCheck.empty && !showEmptyErrors) ? null : birthCheck.error;
  const onError = onCheck.ok ? null : onCheck.error;

  const age = birth !== null && on !== null ? ageOn(birth, on) : null;
  if (birth !== null && on !== null && age === null) {
    birthError = "A data de nascimento precisa ser anterior à data do cálculo.";
  }

  let summary: string | null = null;
  let content = null;

  if (age && birth !== null && on !== null) {
    const exact = formatPeriod(age.exact);
    const verb = isToday ? "tem" : on < today ? "tinha" : "terá";
    summary = `Quem nasceu em ${formatBR(birth)} ${verb} ${exact}${isToday ? "" : ` em ${formatBR(on)}`}.`;

    const main =
      age.years > 0 ? plural(age.years, "ano", "anos") : age.exact.months > 0 ? plural(age.exact.months, "mês", "meses") : formatDays(age.exact.days);
    const milestone = nextMilestone(birth, on);
    const leapBirth = (() => {
      const { month, day } = toCivil(birth);
      return month === 2 && day === 29;
    })();

    content = (
      <>
        <Highlight
          label={age.isBirthday ? (isToday ? "Hoje é seu aniversário! Parabéns!" : "Dia do aniversário") : isToday ? "Idade hoje" : `Idade em ${formatBR(on)}`}
          value={main}
          sub={exact}
        />
        {leapBirth && (
          <div className="mt-4">
            <Notice tone="info">
              Quem nasce em 29 de fevereiro completa mais um ano em 1º de março nos anos que não são bissextos, pela regra de contagem
              de prazos do Código Civil (art. 132, § 3º). Nos anos bissextos, o aniversário cai no próprio dia 29.
            </Notice>
          </div>
        )}
        <Rows
          rows={[
            { label: "Data de nascimento", value: formatLong(birth) },
            { label: "Idade exata", value: exact },
            { label: "Total de dias vividos", value: formatDays(age.totalDays) },
            { label: "Em semanas", value: formatWeeks(age.totalDays) },
            { label: "Em meses completos", value: plural(age.totalMonths, "mês", "meses") },
            { label: "Em horas (aproximado)", value: `${formatInt(age.totalDays * 24)} horas` },
            {
              label: "Próximo aniversário",
              value: `${formatBR(age.nextBirthday)} (${weekdayName(age.nextBirthday)}): ${plural(age.nextAge, "ano", "anos")}, daqui a ${formatDays(age.daysToNextBirthday)}`,
            },
            { label: "29 de fevereiro vividos", value: formatInt(age.leapDays) },
            ...(milestone
              ? [{ label: `Marco de ${formatInt(milestone.days)} dias`, value: `${formatBR(milestone.date)} (${weekdayName(milestone.date)})` }]
              : []),
          ]}
        />
      </>
    );
  }

  return (
    <div className={`grid items-start gap-4 ${twoColumns}`}>
      <InputCard
        title="Informe a data de nascimento"
        onClear={() => {
          setShowEmptyErrors(false);
          setBirthInput("");
          setOnInput("");
        }}
      >
        <DateField label="Data de nascimento" value={birthValue} onChange={setBirthInput} error={birthError} />
        <DateField
          label="Calcular a idade em"
          value={onValue}
          onChange={setOnInput}
          onToday={() => setOnInput("")}
          error={onError}
          hint="Hoje, por padrão. Mude para saber a idade numa data específica, como a de um concurso."
        />
        <ShowResultButton target={resultRef} onClick={() => setShowEmptyErrors(true)} />
      </InputCard>

      <ResultCard
        ref={resultRef}
        srSummary={summary ?? ""}
        actions={<ResultActions summary={summary} params={{ modo: "idade", nascimento: birthValue || undefined, em: onParam || undefined }} />}
      >
        {content ?? (
          <EmptyState
            message={
              birthError && !(!birthCheck.ok && birthCheck.empty)
                ? "Corrija a data de nascimento para ver a idade."
                : "Informe a data de nascimento para ver a idade exata."
            }
          />
        )}
      </ResultCard>
    </div>
  );
}
