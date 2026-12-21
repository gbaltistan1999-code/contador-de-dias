"use client";

import Link from "next/link";
import { PAGES } from "@/data/pages";
import { siteConfig } from "@/lib/site-config";
import { useConsent } from "./ConsentProvider";

export function CookieBanner() {
  const { ready, choice, save, openSettings, settingsOpen } = useConsent();
  if (!ready || choice || settingsOpen) return null;

  const hasOptional = siteConfig.optionalServices.analytics || siteConfig.optionalServices.marketing;

  return (
    <section
      aria-label="Aviso de cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/98 shadow-[0_-8px_30px_-12px_rgb(11_46_107/0.35)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 sm:py-4 md:flex-row md:items-center md:gap-6">
        <p className="text-sm leading-snug text-ink-soft">
          {hasOptional
            ? "Usamos armazenamento necessário para o site funcionar e, com a sua permissão, serviços opcionais. "
            : "Este site usa apenas armazenamento necessário (para lembrar esta escolha). Não usamos cookies de análise nem de publicidade. "}
          <Link href={PAGES.privacidade.path} className="font-semibold text-accent-strong underline underline-offset-2">
            Política de Privacidade
          </Link>
        </p>
        <div className="grid shrink-0 grid-cols-3 gap-2 md:flex">
          <button
            type="button"
            onClick={openSettings}
            className="min-h-11 rounded-xl border border-line-strong bg-white px-2 text-[13px] font-semibold text-ink sm:px-4 sm:text-sm"
          >
            Configurações
          </button>
          <button
            type="button"
            onClick={() => save(false, false)}
            className="min-h-11 rounded-xl border border-accent bg-white px-2 text-[13px] font-semibold text-accent-strong sm:px-4 sm:text-sm"
          >
            Rejeitar opcionais
          </button>
          <button
            type="button"
            onClick={() => save(siteConfig.optionalServices.analytics, siteConfig.optionalServices.marketing)}
            className="min-h-11 rounded-xl bg-accent px-2 text-[13px] font-semibold text-white sm:px-4 sm:text-sm"
          >
            Aceitar todos
          </button>
        </div>
      </div>
    </section>
  );
}
