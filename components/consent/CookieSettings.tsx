"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { useConsent } from "./ConsentProvider";

function Toggle({
  id,
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-line p-4">
      <div>
        <label htmlFor={id} className="font-display text-base font-bold text-brand-dark">
          {label}
        </label>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="mt-1 h-6 w-6 shrink-0 accent-[var(--color-accent)]"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />
    </div>
  );
}

function SettingsForm() {
  const { choice, save, withdraw, closeSettings } = useConsent();
  const [analytics, setAnalytics] = useState(choice?.analytics ?? false);
  const [marketing, setMarketing] = useState(choice?.marketing ?? false);
  const { analytics: hasAnalytics, marketing: hasMarketing } = siteConfig.optionalServices;

  return (
    <form
      method="dialog"
      onSubmit={(e) => {
        e.preventDefault();
        save(hasAnalytics && analytics, hasMarketing && marketing);
        closeSettings();
      }}
    >
      <div className="space-y-3">
        <Toggle
          id="consent-necessary"
          label="Necessários"
          description="Guardam apenas a sua escolha sobre cookies (chave cdd-consent no seu navegador). Sempre ativos."
          checked
          disabled
        />
        {hasAnalytics && (
          <Toggle
            id="consent-analytics"
            label="Análise"
            description="Estatísticas de uso anônimas para melhorar o site."
            checked={analytics}
            onChange={setAnalytics}
          />
        )}
        {hasMarketing && (
          <Toggle
            id="consent-marketing"
            label="Marketing"
            description="Anúncios e medição de anúncios."
            checked={marketing}
            onChange={setMarketing}
          />
        )}
        {!hasAnalytics && !hasMarketing && (
          <p className="rounded-2xl bg-field p-4 text-sm text-ink-soft">
            No momento não usamos cookies ou serviços de análise nem de marketing. Se isso mudar, esta janela mostrará as novas
            opções e pediremos a sua escolha novamente.
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={() => {
            withdraw();
            closeSettings();
          }}
          className="min-h-11 rounded-xl px-3 text-sm font-semibold text-accent-strong underline underline-offset-2"
        >
          Retirar consentimento
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={closeSettings}
            className="min-h-11 flex-1 rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold"
          >
            Cancelar
          </button>
          <button type="submit" className="min-h-11 flex-1 rounded-xl bg-accent px-4 text-sm font-semibold text-white">
            Salvar preferências
          </button>
        </div>
      </div>
    </form>
  );
}

export function CookieSettings() {
  const { settingsOpen, closeSettings } = useConsent();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (settingsOpen && !dialog.open) dialog.showModal();
    if (!settingsOpen && dialog.open) dialog.close();
  }, [settingsOpen]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="cookie-settings-title"
      onClose={closeSettings}
      onClick={(e) => {
        if (e.target === ref.current) closeSettings();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      <div className="p-5 sm:p-7">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="cookie-settings-title" className="font-display text-2xl font-extrabold text-brand-dark">
            Configurações de cookies
          </h2>
          <button
            type="button"
            onClick={closeSettings}
            aria-label="Fechar"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-field"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {settingsOpen && <SettingsForm />}
      </div>
    </dialog>
  );
}
