import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/lib/site-config";
import { getBuildDay } from "@/lib/build-date";
import { hasPosts } from "@/lib/blog";
import { toCivil } from "@/lib/dates";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { CookieSettings } from "@/components/consent/CookieSettings";
import { ConsentScripts } from "@/components/consent/ConsentScripts";

/**
 * Estrutura raiz das páginas em português (<html lang="pt-BR">, cabeçalho, rodapé e consentimento).
 * Usada pelo layout de app/(pt) e pelo app/global-not-found.tsx, para que o 404 continue idêntico.
 */
export const ptRootMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  formatDetection: { telephone: false, date: false, address: false, email: false },
  verification: siteConfig.googleSiteVerification ? { google: siteConfig.googleSiteVerification } : undefined,
};

export const rootViewport: Viewport = {
  themeColor: "#0b2e6b",
  width: "device-width",
  initialScale: 1,
};

export function PtRootShell({ children }: { children: React.ReactNode }) {
  const year = toCivil(getBuildDay()).year;
  const showBlog = hasPosts();
  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen flex-col antialiased">
        <ConsentProvider>
          <a
            href="#conteudo"
            className="sr-only z-[60] rounded-lg bg-amber px-4 py-2 font-semibold text-brand-darker focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
          >
            Pular para o conteúdo
          </a>
          <Header showBlog={showBlog} />
          <main id="conteudo" className="flex-1">
            {children}
          </main>
          <Footer year={year} showBlog={showBlog} />
          <CookieBanner />
          <CookieSettings />
          <ConsentScripts />
        </ConsentProvider>
      </body>
    </html>
  );
}
