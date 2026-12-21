import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="4" y="7" width="32" height="29" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
      <rect x="4" y="7" width="32" height="9" rx="6" fill="#1565c0" />
      <rect x="4" y="12" width="32" height="4" fill="#1565c0" />
      <rect x="11" y="3" width="4" height="8" rx="2" fill="#0d47a1" />
      <rect x="25" y="3" width="4" height="8" rx="2" fill="#0d47a1" />
      <g fill="#cbd5e1">
        <rect x="9" y="20" width="5" height="4" rx="1" />
        <rect x="17.5" y="20" width="5" height="4" rx="1" />
        <rect x="9" y="27" width="5" height="4" rx="1" />
        <rect x="17.5" y="27" width="5" height="4" rx="1" />
        <rect x="26" y="27" width="5" height="4" rx="1" />
      </g>
      <rect x="26" y="20" width="5" height="4" rx="1" fill="#22c55e" />
    </svg>
  );
}

/** Logo do site. "dark" = texto escuro (cabeçalho branco); "light" = texto branco (rodapé escuro). */
export function Logo({ onClick, tone = "dark" }: { onClick?: () => void; tone?: "dark" | "light" }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={`flex min-h-11 items-center gap-2.5 font-display text-lg font-extrabold uppercase tracking-wide ${
        tone === "dark" ? "text-brand-dark" : "text-white"
      }`}
      aria-label="Contador de Dias — página inicial"
    >
      <LogoMark />
      <span>
        Contador de <span className={tone === "dark" ? "text-accent" : "text-[#7cb8ff]"}>Dias</span>
      </span>
    </Link>
  );
}
