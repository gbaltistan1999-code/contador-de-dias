import type { CSSProperties } from "react";
import { siFacebook, siInstagram, siPinterest, siTiktok, siX, siYoutube, type SimpleIcon } from "simple-icons";
import { siteConfig } from "@/lib/site-config";
import { getAllEsPosts } from "@/lib/blog-es";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { ES_NAV, EsLogo } from "./nav";

const SOCIAL_ICONS: Record<string, SimpleIcon> = {
  instagram: siInstagram,
  facebook: siFacebook,
  pinterest: siPinterest,
  youtube: siYoutube,
  tiktok: siTiktok,
  x: siX,
};

/** Páginas institucionais existem só em português: o texto do link avisa. */
const LEGAL_LINKS = [
  { href: "/sobre/", label: "Sobre nosotros (en portugués)" },
  { href: "/contato/", label: "Contacto (en portugués)" },
  { href: "/politica-de-privacidade/", label: "Política de privacidad (en portugués)" },
  { href: "/termos-de-uso/", label: "Términos de uso (en portugués)" },
  { href: "/politica-de-cookies/", label: "Política de cookies (en portugués)" },
];

const linkClass = "inline-flex min-h-9 items-center text-white/80 transition hover:translate-x-1 hover:text-white";
const headingClass = "font-display text-sm font-extrabold uppercase tracking-widest text-[#8ec5ff]";

export function EsFooter({ year }: { year: number }) {
  const socials = Object.entries(siteConfig.socialLinks).filter(([, url]) => Boolean(url));
  const posts = getAllEsPosts();
  return (
    <footer className="mt-20 bg-brand-dark text-white">
      <div aria-hidden="true" className="h-1 bg-gradient-to-r from-accent via-[#42a5f5] to-[#22c55e]" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <EsLogo tone="light" />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-white/75">
            Herramienta gratuita para contar días entre fechas, días hábiles y cuántos días faltan. Todo se calcula en tu navegador.
          </p>
          <a
            href="/es/#contador"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-success px-5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_-8px_rgb(0_0_0/0.5)] transition hover:-translate-y-px hover:bg-success-strong"
          >
            Contar días ahora
          </a>
        </div>

        <nav aria-label="En esta página">
          <h2 className={headingClass}>En esta página</h2>
          <ul className="mt-4 space-y-1 text-[15px]">
            <li>
              <a href="/es/#contador" className={linkClass}>
                Contador de días
              </a>
            </li>
            {ES_NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={linkClass}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          {posts.length > 0 && (
            <>
              <h2 className={`mt-8 ${headingClass}`}>Artículos</h2>
              <ul className="mt-4 space-y-1 text-[15px]">
                {posts.map((post) => (
                  <li key={post.slug}>
                    <a href={post.path} className={linkClass}>
                      {post.coverLabel}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        <nav aria-label="Información legal">
          <h2 className={headingClass}>Información legal</h2>
          <ul className="mt-4 space-y-1 text-[15px]">
            {LEGAL_LINKS.map((item) => (
              <li key={item.href}>
                <a href={item.href} hrefLang="pt-BR" className={linkClass}>
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <CookieSettingsButton className={`${linkClass} cursor-pointer text-left`} label="Configuración de cookies" />
            </li>
          </ul>
          {socials.length > 0 && (
            <>
              <h2 className={`mt-8 ${headingClass}`}>Síguenos</h2>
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
                        title={`${label} de ${siteConfig.name}`}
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
                        <span className="sr-only">{label} (se abre en una pestaña nueva)</span>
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
        <div className="mx-auto max-w-6xl px-4 py-5 text-sm text-white/65 sm:px-6">
          <p>
            © {year} {siteConfig.name}. Resultados informativos: confirma los plazos importantes.
          </p>
        </div>
      </div>
    </footer>
  );
}
