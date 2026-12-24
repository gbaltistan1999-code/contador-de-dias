import "@fontsource-variable/saira";
import "../globals.css";
import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";
import { getBuildDay } from "@/lib/build-date";
import { toCivil } from "@/lib/dates";
import { rootViewport } from "@/components/layout/PtRootShell";
import { EsHeader } from "@/components/layout/es/EsHeader";
import { EsFooter } from "@/components/layout/es/EsFooter";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { CookieSettings } from "@/components/consent/CookieSettings";
import { ConsentScripts } from "@/components/consent/ConsentScripts";

/** Layout raiz da versão em espanhol (<html lang="es">). */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: "Contador de Días", template: `%s | ${siteConfig.name}` },
  applicationName: siteConfig.name,
  formatDetection: { telephone: false, date: false, address: false, email: false },
  verification: siteConfig.googleSiteVerification ? { google: siteConfig.googleSiteVerification } : undefined,
};

export const viewport = rootViewport;

export default function EsRootLayout({ children }: { children: React.ReactNode }) {
  const year = toCivil(getBuildDay()).year;
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col antialiased">
        <ConsentProvider>
          <a
            href="#contenido"
            className="sr-only z-[60] rounded-lg bg-amber px-4 py-2 font-semibold text-brand-darker focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
          >
            Saltar al contenido
          </a>
          <EsHeader />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <EsFooter year={year} />
          <CookieBanner locale="es" />
          <CookieSettings locale="es" />
          <ConsentScripts />
        </ConsentProvider>
      </body>
    </html>
  );
}
