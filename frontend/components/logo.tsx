/** Marca do filtra: lente dividida ao meio, metade processada e metade original (o mesmo desenho de app/icon.svg). */
export function Marca({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <circle cx="16" cy="16" r="8.25" fill="none" className="stroke-primary-foreground" strokeWidth="2.5" />
      <path d="M16 7.75a8.25 8.25 0 0 0 0 16.5z" className="fill-primary-foreground" />
      <path d="M16 4.5v23" className="stroke-primary-foreground" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <Marca className="size-7" />
      <span className="text-base">filtra</span>
    </span>
  );
}
