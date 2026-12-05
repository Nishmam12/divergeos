/** The DivergeOS mark on its tile. Decorative: the name beside it does the naming. */
export function BrandMark() {
  return (
    <span aria-hidden className="lit flex size-9 shrink-0 items-center justify-center rounded-[10px]">
      <svg viewBox="0 0 32 32" className="size-[58%]" fill="currentColor">
        <path d="M9 23 L15 17 L24 8 M15 17 L24 22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="23" r="3.2" />
        <circle cx="24" cy="8" r="3.2" />
        <circle cx="24" cy="22" r="3.2" />
      </svg>
    </span>
  );
}
