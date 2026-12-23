const LETTERS = "АБВГДЕЖЗ";

/** Кружок с буквой, как в бланке ОРТ: выбранный ответ закрашен */
export const Bubble = ({ index, filled }: { index: number; filled: boolean }) => (
  <span
    aria-hidden="true"
    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-display text-sm font-semibold transition-colors ${
      filled
        ? "border-slate-900 bg-slate-900 text-slate-900"
        : "border-slate-400 text-slate-600 group-hover:border-slate-900"
    }`}
  >
    {LETTERS[index] ?? index + 1}
  </span>
);
