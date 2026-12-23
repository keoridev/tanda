import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { EASE } from "~shared/ui/motion";

export const Field: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-slate-800">{label}</span>
    {children}
  </label>
);

/** Белый блок с заголовком: видно, где начинается и заканчивается раздел */
export const Panel: React.FC<{
  title: React.ReactNode;
  hint?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ title, hint, action, className = "", children }) => (
  <section className={`min-w-0 rounded-xl border border-slate-300 bg-white ${className}`}>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">
      <div className="min-w-0">
        <h2 className="font-display text-lg font-bold text-slate-900">{title}</h2>
        {hint && <p className="text-sm text-slate-600">{hint}</p>}
      </div>
      {action}
    </div>
    <div className="p-4 sm:p-5">{children}</div>
  </section>
);

/** Часть редактора внутри раскрытой строки */
export const Group: React.FC<{
  title: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ title, hint, children }) => (
  <div>
    <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
    {hint && <p className="text-sm text-slate-600">{hint}</p>}
    <div className="mt-3">{children}</div>
  </div>
);

export const Badge: React.FC<{ warn?: boolean; children: React.ReactNode }> = ({
  warn,
  children,
}) => (
  <span
    className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${
      warn
        ? "border-amber-800/40 bg-amber-50 text-amber-800"
        : "border-slate-300 bg-slate-100 text-slate-800"
    }`}
  >
    {children}
  </span>
);

/** Крупная метка слева от строки: номер, код, инициалы */
export const Lead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 px-1.5 font-display text-sm font-bold text-white">
    {children}
  </span>
);

interface RowProps {
  open: boolean;
  onToggle: () => void;
  lead?: React.ReactNode;
  title: React.ReactNode;
  meta?: React.ReactNode;
  muted?: boolean;
  children: React.ReactNode;
}

/** Строка списка, раскрывающаяся в редактор */
export const Row: React.FC<RowProps> = ({
  open,
  onToggle,
  lead,
  title,
  meta,
  muted,
  children,
}) => (
  <div
    className={`overflow-hidden rounded-xl border bg-white transition-colors ${
      open ? "border-brand-600 ring-1 ring-brand-600" : "border-slate-300 hover:border-brand-600"
    } ${muted ? "border-dashed" : ""}`}
  >
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`flex w-full cursor-pointer items-center gap-3 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600 sm:gap-4 sm:px-4 ${
        open ? "border-b border-slate-200 bg-brand-50" : ""
      }`}
    >
      {lead}
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-semibold leading-snug text-slate-900">{title}</span>
        {(meta || muted) && (
          <span className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            {muted && <Badge warn>Скрыт от учеников</Badge>}
            {meta}
          </span>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700">
        <span className="hidden sm:inline">{open ? "Свернуть" : "Изменить"}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-5 w-5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </span>
    </button>
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE }}
          className="overflow-hidden"
        >
          <div className="space-y-6 p-3 sm:p-5">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);
