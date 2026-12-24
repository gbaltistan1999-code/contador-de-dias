"use client";

import { createContext, useContext, type ReactNode } from "react";
import { UI_STRINGS, type Locale, type UiStrings } from "@/lib/i18n/ui";

const LocaleContext = createContext<Locale>("pt");

/** Define o idioma das peças compartilhadas. Sem provider, tudo fica em português (padrão do site). */
export function UiLocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useUiLocale(): Locale {
  return useContext(LocaleContext);
}

export function useUi(): UiStrings {
  return UI_STRINGS[useContext(LocaleContext)];
}
