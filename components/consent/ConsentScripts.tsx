"use client";

import { siteConfig } from "@/lib/site-config";
import { useConsent } from "./ConsentProvider";

/**
 * ÚNICO lugar autorizado a carregar scripts opcionais de terceiros.
 *
 * Cada script só pode ser renderizado quando (1) o serviço está ativo em
 * siteConfig.optionalServices e (2) o visitante consentiu com a categoria.
 * No lançamento nenhum serviço está ativo, então nada é carregado.
 *
 * Exemplo (veja o README para AdSense + Google Consent Mode v2):
 *
 *   import Script from "next/script";
 *   {marketing && <Script src="https://pagead2.googlesyndication.com/..." strategy="afterInteractive" />}
 */
export function ConsentScripts() {
  const { choice } = useConsent();
  const analytics = siteConfig.optionalServices.analytics && choice?.analytics === true;
  const marketing = siteConfig.optionalServices.marketing && choice?.marketing === true;

  if (!analytics && !marketing) return null;

  // Adicione aqui os scripts dos serviços configurados.
  return null;
}
