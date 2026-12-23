/**
 * Логотип: «танда» по-кыргызски «выбери».
 * Буква «Т» и галочка: выбор сделан.
 */
export const LogoMark = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <rect width="48" height="48" rx="12" style={{ fill: "var(--logo-bg)" }} />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 14H35" style={{ stroke: "var(--logo-fg)" }} strokeWidth="4.5" />
      <path d="M14 28L22 35L35 21" style={{ stroke: "var(--logo-fg)" }} strokeWidth="5" />
    </g>
  </svg>
);

export const Logo = ({
  light = false,
  compact = false,
}: {
  light?: boolean;
  /** Прятать подпись на узких экранах, где рядом стоят кнопки */
  compact?: boolean;
}) => (
  <span className="flex items-center gap-2.5">
    <LogoMark className="h-10 w-10" />
    <span className="font-display leading-none">
      <span
        className={`block text-xl font-extrabold tracking-wide ${light ? "text-white" : "text-slate-900"}`}
      >
        TAN<span className={light ? "text-brand-200" : "text-brand-600"}>DA</span>
      </span>
      <span
        className={`mt-1 text-[11px] ${compact ? "hidden min-[440px]:block" : "block"} font-medium tracking-wide ${light ? "text-white/70" : "text-slate-500"}`}
      >
        Профориентация Комтехно
      </span>
    </span>
  </span>
);
