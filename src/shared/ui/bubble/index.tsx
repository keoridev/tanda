const LETTERS = "АБВГДЕЖЗ";

/** Кружок с буквой, как в бланке ОРТ: выбранный ответ закрашивается от центра */
export const Bubble = ({ index, filled }: { index: number; filled: boolean }) => (
  <span
    aria-hidden="true"
    className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-display text-sm font-semibold text-slate-600 transition-colors ${
      filled ? "border-slate-900" : "border-slate-400 group-hover:border-slate-900"
    }`}
  >
    {LETTERS[index] ?? index + 1}
    <span
      className={`absolute -inset-[2.5px] rounded-full bg-slate-900 transition-transform duration-200 ease-out motion-reduce:transition-none ${
        filled ? "scale-100" : "scale-0"
      }`}
    />
  </span>
);
