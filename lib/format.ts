/** Formatação de números e textos em pt-BR, feita manualmente para que servidor e navegador gerem exatamente o mesmo texto. */

export function formatInt(value: number): string {
  const sign = value < 0 ? "-" : "";
  const digits = String(Math.abs(Math.trunc(value)));
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Número com casas decimais e vírgula: 1.234,5 */
export function formatDecimal(value: number, decimals = 1): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const sign = value < 0 ? "-" : "";
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decPart && Number(decPart) !== 0 ? `${sign}${formattedInt},${decPart}` : `${sign}${formattedInt}`;
}

export function plural(value: number, singular: string, pluralForm: string): string {
  return `${formatInt(value)} ${Math.abs(value) === 1 ? singular : pluralForm}`;
}

export function joinPt(parts: string[]): string {
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`;
}

export function formatDays(value: number): string {
  return plural(value, "dia", "dias");
}

/** "10 semanas e 3 dias" */
export function formatWeeks(totalDays: number): string {
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  if (weeks === 0) return formatDays(days);
  if (days === 0) return plural(weeks, "semana", "semanas");
  return `${plural(weeks, "semana", "semanas")} e ${formatDays(days)}`;
}

/** "2 anos, 3 meses e 4 dias" */
export function formatPeriod(period: { years: number; months: number; days: number }): string {
  const parts: string[] = [];
  if (period.years) parts.push(plural(period.years, "ano", "anos"));
  if (period.months) parts.push(plural(period.months, "mês", "meses"));
  if (period.days) parts.push(formatDays(period.days));
  return parts.length ? joinPt(parts) : "0 dias";
}
