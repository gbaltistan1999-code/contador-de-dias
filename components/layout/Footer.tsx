import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { FOOTER_INSTITUTIONAL, FOOTER_TOOLS, PAGES, type PageKey } from "@/data/pages";
import { siteConfig } from "@/lib/site-config";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { Logo } from "./Logo";

const SOCIAL_LABELS: Record<string, string> = { pinterest: "Pinterest", instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", tiktok: "TikTok", x: "X" };

const linkClass = "inline-flex min-h-9 items-center text-white/80 hover:text-white hover:underline underline-offset-4";

export function Footer({ year, showBlog = false }: { year: number; showBlog?: boolean }) {
  const socials = Object.entries(siteConfig.socialLinks).filter(([, url]) => Boolean(url));
  const tools: PageKey[] = showBlog ? [...FOOTER_TOOLS, "blog"] : FOOTER_TOOLS;
  return (
    <footer className="mt-20 bg-brand-dark text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-white/75">
            Ferramentas gratuitas para contar dias entre datas, dias úteis e prazos, com guias em português. Tudo calculado no seu
            navegador.
          </p>
          <Link
            href="/#contador"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-amber px-5 font-display text-sm font-bold uppercase tracking-wide text-brand-darker hover:brightness-105"
          >
            Contar dias agora
          </Link>
        </div>

        <nav aria-label="Ferramentas e guias">
          <h2 className="font-display text-sm font-extrabold uppercase tracking-widest text-amber">Ferramentas e guias</h2>
          <ul className="mt-4 space-y-1 text-[15px]">
            {tools.map((key) => (
              <li key={key}>
                <Link href={PAGES[key].path} className={linkClass}>
                  {key === "home" ? "Contador de dias" : PAGES[key].label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Institucional">
          <h2 className="font-display text-sm font-extrabold uppercase tracking-widest text-amber">Institucional</h2>
          <ul className="mt-4 space-y-1 text-[15px]">
            {FOOTER_INSTITUTIONAL.map((key) => (
              <li key={key}>
                <Link href={PAGES[key].path} className={linkClass}>
                  {PAGES[key].label}
                </Link>
              </li>
            ))}
            <li>
              <CookieSettingsButton className={`${linkClass} cursor-pointer text-left`} />
            </li>
          </ul>
          {socials.length > 0 && (
            <>
              <h2 className="mt-8 font-display text-sm font-extrabold uppercase tracking-widest text-amber">Siga-nos</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {socials.map(([name, url]) => (
                  <li key={name}>
                    <a
                      href={url}
                      target="_blank"
                      rel="me noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-4 text-[15px] font-semibold text-white/90 hover:border-amber hover:text-white"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      {SOCIAL_LABELS[name] ?? name}
                      <span className="sr-only">(abre em nova aba)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-sm text-white/65 sm:flex-row sm:justify-between sm:px-6">
          <p>
            © {year} {siteConfig.name}. Resultados informativos — confirme prazos importantes.
          </p>
          <p>Feriados conferidos em {siteConfig.holidaysVerifiedOn}.</p>
        </div>
      </div>
    </footer>
  );
}
