"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { LangSwitch } from "../LangSwitch";
import { ES_BLOG_LINK, ES_NAV, ES_NAV_DESKTOP, ES_WEEK_LINK, EsLogo } from "./nav";

export function EsHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const pathname = usePathname() || "";
  const blogActive = pathname.startsWith("/es/blog");
  const weekActive = pathname.startsWith(ES_WEEK_LINK.href.slice(0, -1));
  const linkClass =
    "whitespace-nowrap rounded-lg px-3 py-2 text-[15px] font-semibold text-ink-soft transition-colors hover:bg-accent-soft hover:text-accent-strong";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 shadow-[0_6px_20px_-16px_rgb(11_46_107/0.35)] backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <EsLogo onClick={close} />

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {ES_NAV_DESKTOP.map((item) => (
            <a key={item.href} href={item.href} className={`${linkClass} ${item.href === "/es/#preguntas" || item.href === "/es/#sumar-restar" ? "hidden xl:block" : ""}`}>
              {item.label}
            </a>
          ))}
          <a
            href={ES_WEEK_LINK.href}
            aria-current={weekActive ? "page" : undefined}
            className={`${linkClass} ${weekActive ? "bg-accent-soft text-accent-strong" : ""}`}
          >
            {ES_WEEK_LINK.label}
          </a>
          <a
            href={ES_BLOG_LINK.href}
            aria-current={blogActive ? "page" : undefined}
            className={`${linkClass} ${blogActive ? "bg-accent-soft text-accent-strong" : ""}`}
          >
            {ES_BLOG_LINK.label}
          </a>
          <a
            href="/es/#contador"
            className="ml-3 inline-flex h-11 items-center whitespace-nowrap rounded-xl bg-success px-5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-[0_6px_16px_-8px_rgb(21_128_61/0.7)] transition hover:-translate-y-px hover:bg-success-strong"
          >
            Contar días
          </a>
        </nav>

        <LangSwitch current="es" className="ml-auto lg:ml-0" />

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-brand-dark hover:bg-field lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      <div id="menu-movil" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-white lg:hidden">
        <nav aria-label="Menú móvil" className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4">
          {ES_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={close}
              className="flex min-h-12 items-center rounded-xl px-3 text-base font-semibold text-ink-soft hover:bg-field"
            >
              {item.label}
            </a>
          ))}
          <a
            href={ES_WEEK_LINK.href}
            onClick={close}
            aria-current={weekActive ? "page" : undefined}
            className={`flex min-h-12 items-center rounded-xl px-3 text-base font-semibold hover:bg-field ${weekActive ? "bg-accent-soft text-accent-strong" : "text-ink-soft"}`}
          >
            {ES_WEEK_LINK.label}
          </a>
          <a
            href={ES_BLOG_LINK.href}
            onClick={close}
            aria-current={blogActive ? "page" : undefined}
            className={`flex min-h-12 items-center rounded-xl px-3 text-base font-semibold hover:bg-field ${blogActive ? "bg-accent-soft text-accent-strong" : "text-ink-soft"}`}
          >
            {ES_BLOG_LINK.label}
          </a>
          <a
            href="/es/#contador"
            onClick={close}
            className="mt-2 flex h-12 items-center justify-center rounded-xl bg-success font-display text-base font-bold uppercase tracking-wide text-white hover:bg-success-strong"
          >
            Contar días
          </a>
        </nav>
      </div>
    </header>
  );
}
