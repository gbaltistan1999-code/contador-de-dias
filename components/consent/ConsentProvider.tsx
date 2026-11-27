"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  CONSENT_STORAGE_KEY,
  makeConsent,
  parseConsent,
  readConsentRaw,
  writeConsent,
  type ConsentChoice,
} from "@/lib/consent";

interface ConsentContextValue {
  /** false até o navegador carregar (no HTML estático nada é exibido). */
  ready: boolean;
  choice: ConsentChoice | null;
  save: (analytics: boolean, marketing: boolean) => void;
  withdraw: () => void;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CONSENT_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

// Sem localStorage disponível (modo privado restrito), guarda a escolha só na memória desta visita.
let memoryFallback: string | null = null;
const SERVER = "__server__";

export function ConsentProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readConsentRaw() ?? memoryFallback,
    () => SERVER,
  );
  const ready = raw !== SERVER;
  const choice = ready ? parseConsent(raw) : null;
  const [settingsOpen, setSettingsOpen] = useState(false);

  const save = useCallback((analytics: boolean, marketing: boolean) => {
    const next = makeConsent(analytics, marketing);
    if (!writeConsent(next)) memoryFallback = JSON.stringify(next);
    notify();
  }, []);

  const withdraw = useCallback(() => {
    writeConsent(null);
    memoryFallback = null;
    notify();
  }, []);

  const value = useMemo<ConsentContextValue>(
    () => ({
      ready,
      choice,
      save,
      withdraw,
      settingsOpen,
      openSettings: () => setSettingsOpen(true),
      closeSettings: () => setSettingsOpen(false),
    }),
    [ready, choice, save, withdraw, settingsOpen],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error("useConsent precisa estar dentro de <ConsentProvider>");
  return ctx;
}
