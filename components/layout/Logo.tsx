import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="4" y="7" width="32" height="29" rx="6" fill="#ffffff" />
      <rect x="4" y="7" width="32" height="9" rx="6" fill="#0f7a50" />
      <rect x="4" y="12" width="32" height="4" fill="#0f7a50" />
      <rect x="11" y="3" width="4" height="8" rx="2" fill="#ffffff" />
      <rect x="25" y="3" width="4" height="8" rx="2" fill="#ffffff" />
      <g fill="#cdd6d1">
        <rect x="9" y="20" width="5" height="4" rx="1" />
        <rect x="17.5" y="20" width="5" height="4" rx="1" />
        <rect x="9" y="27" width="5" height="4" rx="1" />
        <rect x="17.5" y="27" width="5" height="4" rx="1" />
        <rect x="26" y="27" width="5" height="4" rx="1" />
      </g>
      <rect x="26" y="20" width="5" height="4" rx="1" fill="#f5b301" />
    </svg>
  );
}

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="flex min-h-11 items-center gap-2.5 font-display text-lg font-extrabold uppercase tracking-wide text-white"
      aria-label="Contador de Dias — página inicial"
    >
      <LogoMark />
      <span>Contador de Dias</span>
    </Link>
  );
}
