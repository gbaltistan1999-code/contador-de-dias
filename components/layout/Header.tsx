"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { MAIN_NAV, PAGES, type PageKey } from "@/data/pages";
import { withSlash } from "@/lib/links";
import { Logo } from "./Logo";

export function Header({ showBlog = false }: { showBlog?: boolean }) {
  // O link do Blog só aparece quando houver pelo menos um artigo publicado.
  const nav: PageKey[] = showBlog ? [...MAIN_NAV.slice(0, -1), "blog", MAIN_NAV[MAIN_NAV.length - 1]] : MAIN_NAV;
  const pathname = withSlash(usePathname() || "/");
  // O menu fica aberto apenas na rota em que foi aberto: mudar de página o fecha.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);

  return (
    <header className="sticky top-0 z-40 bg-brand-dark shadow-[0_1px_0_rgb(255_255_255/0.06)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo onClick={close} />

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {nav.map((key) => {
            const page = PAGES[key];
            const active = pathname === page.path;
            return (
              <Link
                key={key}
                href={page.path}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-[15px] font-semibold transition-colors hover:text-white ${
                  active ? "text-amber" : "text-white/85"
                }`}
              >
                {page.label}
              </Link>
            );
          })}
          <Link
            href="/#contador"
            className="ml-3 inline-flex h-11 items-center rounded-xl bg-amber px-5 font-display text-sm font-bold uppercase tracking-wide text-brand-darker transition hover:brightness-105"
          >
            Contar dias
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white hover:bg-white/10 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movel"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      <div id="menu-movel" hidden={!open} className="border-t border-white/10 bg-brand-dark lg:hidden">
        <nav aria-label="Menu móvel" className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4">
          {nav.map((key) => {
            const page = PAGES[key];
            const active = pathname === page.path;
            return (
              <Link
                key={key}
                href={page.path}
                onClick={close}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center rounded-xl px-3 text-base font-semibold hover:bg-white/10 ${
                  active ? "text-amber" : "text-white/90"
                }`}
              >
                {page.label}
              </Link>
            );
          })}
          <Link
            href="/#contador"
            onClick={close}
            className="mt-2 flex h-12 items-center justify-center rounded-xl bg-amber font-display text-base font-bold uppercase tracking-wide text-brand-darker"
          >
            Contar dias
          </Link>
        </nav>
      </div>
    </header>
  );
}
