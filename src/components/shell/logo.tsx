/** Símbolo provisório A (talhão com faixas de voo) – docs/MARCA.md. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="4" fill="var(--brand-700)" />
      <g stroke="var(--paper)" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M12 14 H52" />
        <path d="M52 14 Q58 14 58 20 Q58 26 52 26 H12" />
        <path d="M12 26 Q6 26 6 32 Q6 38 12 38 H52" />
        <path d="M52 38 Q58 38 58 44 Q58 50 52 50 H26" />
      </g>
      <circle cx="20" cy="50" r="5" fill="var(--input)" />
    </svg>
  );
}

export function Logo({ name }: { name: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="size-9" />
      <span className="font-display text-xl font-bold text-brand-900">{name}</span>
    </span>
  );
}
