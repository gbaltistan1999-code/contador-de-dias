"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { MAIN_NAV, MENU_LABELS, PAGES, TOOL_MENU, type PageKey } from "@/data/pages";
import { withSlash } from "@/lib/links";
import { Logo } from "./Logo";
import { LangSwitch } from "./LangSwitch";

const TOOL_PATHS = new Set(TOOL_MENU.flatMap((g) => g.items.map((key) => PAGES[key].path)));
const label = (key: PageKey) => MENU_LABELS[key] ?? PAGES[key].label;

export function Header({ showBlog = false }: { showBlog?: boolean }) {
  // O link do Blog só aparece quando houver pelo menos um artigo publicado.
  const [first, ...rest] = MAIN_NAV;
  const after: PageKey[] = showBlog ? ["blog", ...rest] : rest;
  const pathname = withSlash(usePathname() || "/");
  const toolActive = pathname !== "/" && TOOL_PATHS.has(pathname);

  // Os menus ficam abertos apenas na rota em que foram abertos: mudar de página os fecha.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const [toolsOn, setToolsOn] = useState<string | null>(null);
  const toolsOpen = toolsOn === pathname;
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const close = () => {
    setOpenOn(null);
    setToolsOn(null);
  };

  const dropdownRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);

  // Fecha o menu "Ferramentas" com Esc ou com um clique fora dele.
  useEffect(() => {
    if (!toolsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setToolsOn(null);
        dropdownRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setToolsOn(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [toolsOpen]);

  const openTools = () => {
    window.clearTimeout(hoverTimer.current);
    setToolsOn(pathname);
  };
  const closeToolsSoon = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setToolsOn(null), 150);
  };

  const linkClass = (active: boolean) =>
    `rounded-lg px-3 py-2 text-[15px] font-semibold transition-colors hover:bg-accent-soft hover:text-accent-strong ${active ? "bg-accent-soft text-accent-strong" : "text-ink-soft"}`;

  const desktopLink = (key: PageKey) => {
    const page = PAGES[key];
    const active = pathname === page.path;
    return (
      <Link key={key} href={page.path} aria-current={active ? "page" : undefined} className={linkClass(active)}>
        {page.label}
      </Link>
    );
  };

  const mobileLink = (key: PageKey, text = PAGES[key].label, nested = false) => {
    const page = PAGES[key];
    const active = pathname === page.path;
    return (
      <Link
        key={key}
        href={page.path}
        onClick={close}
        aria-current={active ? "page" : undefined}
        className={`flex items-center rounded-xl px-3 font-semibold hover:bg-field ${
          nested ? "min-h-11 text-[15px]" : "min-h-12 text-base"
        } ${active ? "bg-accent-soft text-accent-strong" : "text-ink-soft"}`}
      >
        {text}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 shadow-[0_6px_20px_-16px_rgb(11_46_107/0.35)] backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo onClick={close} />

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {desktopLink(first)}

          <div ref={dropdownRef} className="relative" onMouseEnter={openTools} onMouseLeave={closeToolsSoon}>
            <button
              type="button"
              aria-expanded={toolsOpen}
              aria-controls="menu-ferramentas"
              onClick={() => (toolsOpen ? setToolsOn(null) : openTools())}
              className={`${linkClass(toolActive)} inline-flex items-center gap-1`}
            >
              Ferramentas
              <ChevronDown className={`h-4 w-4 transition-transform ${toolsOpen ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>

            {/* Os links ficam sempre no HTML (só escondidos), para que os buscadores os encontrem em todas as páginas. */}
            <div
              id="menu-ferramentas"
              hidden={!toolsOpen}
              className="absolute left-1/2 top-full z-50 w-[46rem] -translate-x-1/2 pt-3"
            >
              <div className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-line bg-white p-6 shadow-soft">
                {TOOL_MENU.map((group) => (
                  <div key={group.title}>
                    <p className="px-3 text-xs font-bold uppercase tracking-wider text-muted">{group.title}</p>
                    <ul className="mt-1.5">
                      {group.items.map((key) => {
                        const page = PAGES[key];
                        const active = pathname === page.path;
                        return (
                          <li key={key}>
                            <Link
                              href={page.path}
                              onClick={close}
                              aria-current={active ? "page" : undefined}
                              className={`group block rounded-lg px-3 py-2 transition-colors hover:bg-accent-soft ${active ? "bg-accent-soft" : ""}`}
                            >
                              <span className="block text-[15px] font-semibold text-brand-dark group-hover:text-accent-strong">{label(key)}</span>
                              <span className="block text-[13px] leading-snug text-muted">{page.summary}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {after.map(desktopLink)}
          <Link
            href="/#contador"
            className="ml-3 inline-flex h-11 items-center rounded-xl bg-success px-5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_-8px_rgb(21_128_61/0.7)] transition hover:-translate-y-px hover:bg-success-strong"
          >
            Contar dias
          </Link>
        </nav>

        {/* Seletor de idioma só na página inicial (a versão em espanhol existe apenas para ela). */}
        {pathname === "/" && <LangSwitch current="pt" className="ml-auto lg:ml-0" />}

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-brand-dark hover:bg-field lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movel"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      <div id="menu-movel" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-white lg:hidden">
        <nav aria-label="Menu móvel" className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4">
          {mobileLink(first)}

          <button
            type="button"
            aria-expanded={mobileToolsOpen}
            aria-controls="menu-movel-ferramentas"
            onClick={() => setMobileToolsOpen((v) => !v)}
            className={`flex min-h-12 items-center justify-between rounded-xl px-3 text-base font-semibold hover:bg-field ${
              toolActive ? "text-accent-strong" : "text-ink-soft"
            }`}
          >
            Ferramentas
            <ChevronDown className={`h-5 w-5 transition-transform ${mobileToolsOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          <div id="menu-movel-ferramentas" hidden={!mobileToolsOpen} className="mb-1 ml-3 border-l border-line pl-2">
            {TOOL_MENU.map((group) => (
              <div key={group.title} className="mt-2 first:mt-0">
                <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wider text-muted">{group.title}</p>
                {group.items.map((key) => mobileLink(key, label(key), true))}
              </div>
            ))}
          </div>

          {after.map((key) => mobileLink(key))}
          <Link
            href="/#contador"
            onClick={close}
            className="mt-2 flex h-12 items-center justify-center rounded-xl bg-success font-display text-base font-bold uppercase tracking-wide text-white hover:bg-success-strong"
          >
            Contar dias
          </Link>
        </nav>
      </div>
    </header>
  );
}
