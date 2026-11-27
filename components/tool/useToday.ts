"use client";

import { useCallback, useSyncExternalStore } from "react";
import { todayLocal, type DayNumber } from "@/lib/dates";

/*
 * Hooks do navegador baseados em useSyncExternalStore: durante a hidratação o
 * React usa o valor do servidor (data do build) e, logo em seguida, troca para
 * o valor real do visitante — sem diferença de hidratação.
 */

function subscribeClock(callback: () => void) {
  const id = window.setInterval(callback, 30_000);
  document.addEventListener("visibilitychange", callback);
  window.addEventListener("focus", callback);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", callback);
    window.removeEventListener("focus", callback);
  };
}

/** Data de hoje no fuso local do visitante (data do build durante a pré-renderização). */
export function useToday(buildDay: DayNumber): DayNumber {
  return useSyncExternalStore(subscribeClock, () => todayLocal(), () => buildDay);
}

function subscribeLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("hashchange", callback);
  };
}

/** window.location.search (vazio na pré-renderização, para o HTML da ferramenta ser indexável). */
export function useSearch(): string {
  return useSyncExternalStore(subscribeLocation, () => window.location.search, () => "");
}

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * Relógio que avança a cada `intervalMs` e pausa quando a aba está oculta.
 * Retorna null na pré-renderização.
 */
export function useNow(intervalMs: number): number | null {
  const subscribe = useCallback(
    (callback: () => void) => {
      let id: number | undefined;
      const start = () => {
        stop();
        if (document.visibilityState === "visible") id = window.setInterval(callback, Math.min(intervalMs, 1000));
        callback();
      };
      const stop = () => {
        if (id !== undefined) window.clearInterval(id);
        id = undefined;
      };
      start();
      document.addEventListener("visibilitychange", start);
      return () => {
        stop();
        document.removeEventListener("visibilitychange", start);
      };
    },
    [intervalMs],
  );
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / intervalMs) * intervalMs,
    () => null,
  );
}
