import { easterSunday, type Holiday, type HolidayProvider } from "./holidays";
import { fromCivil, weekday, type DayNumber } from "./dates";

/**
 * Feriados estaduais (e do Distrito Federal) que caem em datas previsíveis.
 *
 * Critério: só entram feriados criados por lei estadual (ou pela Constituição do estado) e tratados como feriado,
 * e não como ponto facultativo, no calendário oficial do próprio estado. Ficam de fora:
 * - pontos facultativos estaduais (variam a cada ano por decreto);
 * - feriados contestados no STF com aplicação divergente (ex.: Corpus Christi no RJ, Lei 11.002/2025);
 * - datas que o governo costuma transferir por decreto (ex.: os demais feriados do Acre, Lei 2.126/2009).
 * Conferido em dezembro de 2026. Revise todo ano junto com os feriados nacionais.
 */

export type UF =
  | "AC" | "AL" | "AP" | "AM" | "BA" | "CE" | "DF" | "ES" | "GO" | "MA" | "MT" | "MS" | "MG" | "PA"
  | "PB" | "PR" | "PE" | "PI" | "RJ" | "RN" | "RS" | "RO" | "RR" | "SC" | "SP" | "SE" | "TO";

export const STATES: { uf: UF; name: string }[] = [
  { uf: "AC", name: "Acre" },
  { uf: "AL", name: "Alagoas" },
  { uf: "AP", name: "Amapá" },
  { uf: "AM", name: "Amazonas" },
  { uf: "BA", name: "Bahia" },
  { uf: "CE", name: "Ceará" },
  { uf: "DF", name: "Distrito Federal" },
  { uf: "ES", name: "Espírito Santo" },
  { uf: "GO", name: "Goiás" },
  { uf: "MA", name: "Maranhão" },
  { uf: "MT", name: "Mato Grosso" },
  { uf: "MS", name: "Mato Grosso do Sul" },
  { uf: "MG", name: "Minas Gerais" },
  { uf: "PA", name: "Pará" },
  { uf: "PB", name: "Paraíba" },
  { uf: "PR", name: "Paraná" },
  { uf: "PE", name: "Pernambuco" },
  { uf: "PI", name: "Piauí" },
  { uf: "RJ", name: "Rio de Janeiro" },
  { uf: "RN", name: "Rio Grande do Norte" },
  { uf: "RS", name: "Rio Grande do Sul" },
  { uf: "RO", name: "Rondônia" },
  { uf: "RR", name: "Roraima" },
  { uf: "SC", name: "Santa Catarina" },
  { uf: "SP", name: "São Paulo" },
  { uf: "SE", name: "Sergipe" },
  { uf: "TO", name: "Tocantins" },
];

const UF_SET = new Set<string>(STATES.map((s) => s.uf));

export function isUF(value: string | null | undefined): value is UF {
  return !!value && UF_SET.has(value.toUpperCase());
}

export function stateName(uf: UF): string {
  return STATES.find((s) => s.uf === uf)!.name;
}

interface StateRule {
  name: string;
  /** Base legal resumida. */
  law: string;
  since?: number;
  /** Data no ano. */
  date: (year: number) => DayNumber;
}

const fixed = (month: number, day: number) => (year: number) => fromCivil(year, month, day);

/** Santa Catarina: a data magna (11/08) vai para o domingo seguinte quando cai em dia útil (Lei estadual 18.531/2022). */
const nextSundayIfWeekday = (month: number, day: number) => (year: number) => {
  const d = fromCivil(year, month, day);
  const wd = weekday(d);
  return wd === 0 || wd === 6 ? d : d + (7 - wd);
};

const RULES: Record<UF, StateRule[]> = {
  AC: [{ name: "Aniversário do Acre", law: "Lei estadual 14/1964", date: fixed(6, 15) }],
  AL: [
    { name: "São João", law: "Lei estadual 5.508/1993", since: 1994, date: fixed(6, 24) },
    { name: "São Pedro", law: "Lei estadual 5.509/1993", since: 1994, date: fixed(6, 29) },
    { name: "Emancipação Política de Alagoas", law: "data magna do estado", date: fixed(9, 16) },
    { name: "Dia do Evangélico", law: "Lei estadual 7.541/2013", since: 2014, date: fixed(11, 30) },
  ],
  AP: [
    { name: "São José, padroeiro do Amapá", law: "Lei estadual 667/2002", since: 2002, date: fixed(3, 19) },
    { name: "Criação do Território Federal do Amapá", law: "Constituição do Estado do Amapá", date: fixed(9, 13) },
  ],
  AM: [
    { name: "Elevação do Amazonas a província", law: "Lei estadual 25/1977", date: fixed(9, 5) },
    { name: "Nossa Senhora da Conceição, padroeira do Amazonas", law: "feriado estadual", date: fixed(12, 8) },
  ],
  BA: [{ name: "Independência da Bahia", law: "Constituição do Estado da Bahia, art. 6º", date: fixed(7, 2) }],
  CE: [{ name: "Data Magna do Ceará (Abolição)", law: "Constituição do Estado do Ceará, art. 18", date: fixed(3, 25) }],
  DF: [{ name: "Dia do Evangélico", law: "Lei distrital 963/1995", since: 1996, date: fixed(11, 30) }],
  ES: [
    {
      name: "Nossa Senhora da Penha",
      law: "Lei estadual 11.010/2019 (segunda-feira, 8 dias após a Páscoa)",
      since: 2020,
      date: (year) => easterSunday(year) + 8,
    },
  ],
  GO: [],
  MA: [{ name: "Adesão do Maranhão à Independência", law: "Lei estadual 2.457/1964", date: fixed(7, 28) }],
  MT: [],
  MS: [{ name: "Criação do Estado de Mato Grosso do Sul", law: "Lei estadual 10/1979", since: 1980, date: fixed(10, 11) }],
  MG: [],
  PA: [{ name: "Adesão do Pará à Independência", law: "Lei estadual 5.999/1996", since: 1996, date: fixed(8, 15) }],
  PB: [{ name: "Fundação do Estado da Paraíba", law: "Lei estadual 3.489/1967", date: fixed(8, 5) }],
  PR: [],
  PE: [{ name: "Revolução Pernambucana (Data Magna)", law: "Lei estadual 16.059/2017", since: 2018, date: fixed(3, 6) }],
  PI: [{ name: "Dia do Piauí", law: "Lei estadual 176/1937", date: fixed(10, 19) }],
  RJ: [
    {
      name: "Carnaval",
      law: "Lei estadual 5.243/2008",
      since: 2009,
      date: (year) => easterSunday(year) - 47,
    },
    { name: "Dia de São Jorge", law: "Lei estadual 5.198/2008", since: 2008, date: fixed(4, 23) },
  ],
  RN: [{ name: "Mártires de Cunhaú e Uruaçu", law: "Lei estadual 8.913/2006", since: 2007, date: fixed(10, 3) }],
  RS: [{ name: "Revolução Farroupilha", law: "Constituição do Estado do RS, art. 6º", date: fixed(9, 20) }],
  RO: [{ name: "Criação do Estado de Rondônia", law: "Lei estadual 2.291/2010", since: 2011, date: fixed(1, 4) }],
  RR: [{ name: "Criação do Estado de Roraima", law: "Constituição do Estado de Roraima, art. 9º", date: fixed(10, 5) }],
  SC: [
    {
      name: "Data Magna de Santa Catarina",
      law: "Lei estadual 18.531/2022 (transferida para o domingo seguinte)",
      since: 2022,
      date: nextSundayIfWeekday(8, 11),
    },
  ],
  SP: [{ name: "Revolução Constitucionalista de 1932", law: "Lei estadual 9.497/1997", since: 1997, date: fixed(7, 9) }],
  SE: [{ name: "Emancipação Política de Sergipe", law: "Constituição do Estado de Sergipe, art. 269", date: fixed(7, 8) }],
  TO: [{ name: "Criação do Estado do Tocantins", law: "Lei estadual 98/1989", since: 1989, date: fixed(10, 5) }],
};

/** Observações mostradas junto do resultado quando o estado tem particularidades. */
export const STATE_NOTES: Partial<Record<UF, string>> = {
  AC: "No Acre, os demais feriados estaduais (como o Dia do Evangélico e o Dia da Amazônia) costumam ser transferidos por decreto e não entram na conta.",
  GO: "Goiás não tem feriado estadual fixo em dia útil; as datas do estado são definidas por decreto a cada ano.",
  MG: "Em Minas Gerais, a data magna é 21 de abril, que já é o feriado nacional de Tiradentes.",
  MT: "Mato Grosso não tem feriado estadual próprio além dos nacionais.",
  PR: "O Paraná não tem feriado estadual desde 2014 (Lei estadual 18.384/2014).",
  RJ: "Corpus Christi como feriado estadual (Lei 11.002/2025) é contestado no STF e não entra na conta.",
  SC: "Em Santa Catarina, a data magna é transferida para o domingo seguinte e não muda a contagem de dias úteis.",
  TO: "O governo do Tocantins pode transferir a data de 5 de outubro por decreto.",
};

export function stateHolidays(uf: UF, year: number): Holiday[] {
  return RULES[uf]
    .filter((r) => !r.since || year >= r.since)
    .map((r) => ({
      date: r.date(year),
      name: `${r.name} (${uf})`,
      kind: "feriado" as const,
      scope: "estadual" as const,
      moveable: false,
      note: r.law,
    }));
}

/** Provedor para HolidayOptions.extraHolidays. */
export function stateHolidayProvider(uf: UF): HolidayProvider {
  return (year) => stateHolidays(uf, year);
}
