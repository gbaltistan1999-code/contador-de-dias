import type { Metadata, Viewport } from "next";
import "@fontsource-variable/saira";
import "./globals.css";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  formatDetection: { telephone: false, date: false, address: false, email: false },
  verification: siteConfig.googleSiteVerification ? { google: siteConfig.googleSiteVerification } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#0c3b2e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
