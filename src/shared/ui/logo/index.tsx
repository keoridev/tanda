/**
 * Логотип: «танда» по-кыргызски «выбери».
 * Буква «Т» и галочка: выбор сделан.
 */
export const LogoMark = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <rect width="48" height="48" rx="14" fill="#0c7d70" />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 13H35" stroke="#fff" strokeWidth="5" />
      <path d="M14 27L22 35L35 21" stroke="#f5b544" strokeWidth="6" />
    </g>
  </svg>
);

export const Logo = ({ light = false }: { light?: boolean }) => (
  <span className="flex items-center gap-2.5">
    <LogoMark className="h-11 w-11" />
    <span className="font-display leading-none">
      <span
        className={`block text-2xl font-black tracking-wider ${light ? "text-white" : "text-gray-900"}`}
      >
        TAN<span className="text-sun-400">DA</span>
      </span>
      <span
        className={`mt-0.5 block text-xs font-medium ${light ? "text-brand-200" : "text-brand-600"}`}
      >
        выбери с comtehno
      </span>
    </span>
  </span>
);
