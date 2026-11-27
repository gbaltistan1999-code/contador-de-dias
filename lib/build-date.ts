import { parseISO, type DayNumber } from "./dates";

/**
 * Data do build (em horário de Brasília). Use SOMENTE em Server Components:
 * o valor é calculado durante a pré-renderização e enviado como prop para os
 * componentes do navegador, que trocam para a data local do visitante logo
 * após carregar. Assim o HTML do servidor e a hidratação são idênticos.
 */
export function getBuildDay(): DayNumber {
  const iso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return parseISO(iso) ?? Math.floor(Date.now() / 86_400_000);
}
