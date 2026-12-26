import { LogoMark } from "../Logo";

/** Menu da versão em espanhol: só links para seções da própria página /es/. */
export const ES_NAV = [
  { href: "/es/#como-usar", label: "Cómo usar" },
  { href: "/es/#corridos-habiles", label: "Corridos o hábiles" },
  { href: "/es/#sumar-restar", label: "Sumar o restar" },
  { href: "/es/#cuantos-faltan", label: "Cuántos faltan" },
  { href: "/es/#excel", label: "Excel" },
  { href: "/es/#preguntas", label: "Preguntas" },
];

/** Página do número de semana: só no cabeçalho. */
export const ES_WEEK_LINK = { href: "/es/en-que-semana-estamos/", label: "Número de semana" };

/** Link do blog: só no cabeçalho (o rodapé não o mostra). */
export const ES_BLOG_LINK = { href: "/es/blog/", label: "Blog" };

/** No menu do computador cabem só estes (o menu móvel e o rodapé mostram todos). */
export const ES_NAV_DESKTOP = ES_NAV.filter((item) => ["/es/#como-usar", "/es/#sumar-restar", "/es/#cuantos-faltan", "/es/#preguntas"].includes(item.href));

export function EsLogo({ tone = "dark", onClick }: { tone?: "dark" | "light"; onClick?: () => void }) {
  return (
    <a
      href="/es/"
      onClick={onClick}
      className={`flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-extrabold uppercase tracking-wide ${
        tone === "dark" ? "text-brand-dark" : "text-white"
      }`}
      aria-label="Contador de Dias — inicio"
    >
      <LogoMark />
      <span>
        Contador de <span className={tone === "dark" ? "text-accent" : "text-[#7cb8ff]"}>Dias</span>
      </span>
    </a>
  );
}
