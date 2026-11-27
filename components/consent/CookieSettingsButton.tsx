"use client";

import { useConsent } from "./ConsentProvider";

export function CookieSettingsButton({ className, label = "Configurações de cookies" }: { className?: string; label?: string }) {
  const { openSettings } = useConsent();
  return (
    <button type="button" onClick={openSettings} className={className}>
      {label}
    </button>
  );
}
