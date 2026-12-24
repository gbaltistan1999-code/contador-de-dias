/**
 * Seletor de idioma "PT | ES" com links rastreáveis (<a href>). Aparece só na página inicial e em /es/.
 * Usa <a> comum: as duas páginas têm layouts raiz diferentes, então a troca é um carregamento completo.
 */
export function LangSwitch({ current, className = "" }: { current: "pt" | "es"; className?: string }) {
  const item = (code: "pt" | "es", href: string, lang: string, title: string) => {
    const active = code === current;
    return (
      <a
        href={href}
        hrefLang={lang}
        lang={lang}
        title={title}
        aria-current={active ? "page" : undefined}
        className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-bold transition-colors ${
          active ? "bg-accent-soft text-accent-strong" : "text-ink-soft hover:bg-field hover:text-accent-strong"
        }`}
      >
        {code.toUpperCase()}
      </a>
    );
  };
  return (
    <div className={`flex items-center text-sm text-muted ${className}`}>
      {item("pt", "/", "pt-BR", "Português")}
      <span aria-hidden="true">|</span>
      {item("es", "/es/", "es", "Español")}
    </div>
  );
}
