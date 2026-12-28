import Link from "next/link";
import type { CSSProperties } from "react";
import { siFacebook, siInstagram, siPinterest, siTiktok, siX, siYoutube, type SimpleIcon } from "simple-icons";
import { FOOTER_INSTITUTIONAL, FOOTER_TOOLS, PAGES, type PageKey } from "@/data/pages";
import { siteConfig } from "@/lib/site-config";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { Logo } from "./Logo";

/** Ícones oficiais das redes (Simple Icons, licença CC0). A chave é a mesma de siteConfig.socialLinks. */
const SOCIAL_ICONS: Record<string, SimpleIcon> = {
  instagram: siInstagram,
  facebook: siFacebook,
  pinterest: siPinterest,
  youtube: siYoutube,
  tiktok: siTiktok,
  x: siX,
};

const linkClass = "inline-flex min-h-9 items-center text-white/80 transition hover:translate-x-1 hover:text-white";
const headingClass = "font-display text-sm font-extrabold uppercase tracking-widest text-[#8ec5ff]";

export function Footer({ year, showBlog = false }: { year: number; showBlog?: boolean }) {
  const socials = Object.entries(siteConfig.socialLinks).filter(([, url]) => Boolean(url));
  const tools: PageKey[] = showBlog ? [...FOOTER_TOOLS, "blog"] : FOOTER_TOOLS;
  return (
    <footer className="mt-20 bg-brand-dark text-white">
      <div aria-hidden="true" className="h-1 bg-gradient-to-r from-accent via-[#42a5f5] to-[#22c55e]" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-white/75">
            Ferramentas gratuitas para contar dias entre datas, dias úteis e prazos, com guias em português. Tudo calculado no seu
            navegador.
          </p>
          <Link
            href="/#contador"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-success px-5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_-8px_rgb(0_0_0/0.5)] transition hover:-translate-y-px hover:bg-success-strong"
          >
            Contar dias agora
          </Link>
          {/* Selos de diretórios: as imagens precisam ser carregadas dos próprios sites para a verificação.
              nofollow: são links em troca do cadastro, e o Google pede que esse tipo de link seja marcado. */}
          <p className="mt-8 flex flex-wrap items-center gap-3">
            <a href="https://twelve.tools" target="_blank" rel="nofollow noopener" className="inline-block opacity-90 transition hover:opacity-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://twelve.tools/badge2-dark.svg" alt="Featured on Twelve Tools" width={148} height={40} loading="lazy" decoding="async" />
            </a>
            <a
              href="https://findly.tools/contador-de-dias?utm_source=contador-de-dias"
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="inline-block opacity-90 transition hover:opacity-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://findly.tools/badges/findly-tools-badge-light.svg" alt="Featured on Findly.tools" width={175} height={55} loading="lazy" decoding="async" />
            </a>
            <a href="https://uno.directory" target="_blank" rel="nofollow noopener" className="inline-block opacity-90 transition hover:opacity-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://uno.directory/uno-directory.svg" alt="Listed on Uno Directory" width={133} height={40} loading="lazy" decoding="async" />
            </a>
            {/* Sem nofollow a pedido do dono do site: a verificação do Startup Benchmarks recusa links com nofollow. */}
            <a
              href="https://startupbenchmarks.com/product/contador-de-dias"
              target="_blank"
              rel="noopener"
              className="inline-block opacity-90 transition hover:opacity-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://startupbenchmarks.com/assets/images/badge.png" alt="Listed on Startup Benchmarks" width={265} height={54} loading="lazy" decoding="async" />
            </a>
          </p>
        </div>

        <nav aria-label="Ferramentas principais">
          <h2 className={headingClass}>Ferramentas principais</h2>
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
          <h2 className={headingClass}>Institucional</h2>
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
              <h2 className={`mt-8 ${headingClass}`}>Siga-nos</h2>
              <ul className="mt-4 flex flex-wrap gap-3">
                {socials.map(([name, url]) => {
                  const icon = SOCIAL_ICONS[name];
                  const label = icon?.title ?? name;
                  return (
                    <li key={name}>
                      <a
                        href={url}
                        target="_blank"
                        rel="me noopener noreferrer"
                        title={`${label} do ${siteConfig.name}`}
                        style={{ "--brand": icon ? `#${icon.hex}` : "var(--color-accent)" } as CSSProperties}
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:-translate-y-0.5 hover:bg-[var(--brand)] hover:ring-transparent focus-visible:bg-[var(--brand)]"
                      >
                        {icon ? (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                            <path d={icon.path} />
                          </svg>
                        ) : (
                          <span aria-hidden="true" className="text-sm font-bold uppercase">
                            {name.slice(0, 2)}
                          </span>
                        )}
                        <span className="sr-only">
                          {label} (abre em nova aba)
                        </span>
                      </a>
                    </li>
                  );
                })}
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
