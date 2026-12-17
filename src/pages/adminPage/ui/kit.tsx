import React from "react";
import { ChevronDown } from "lucide-react";

export const Field: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <label className="block">
    <span className="mb-1 block text-xs text-slate-500">{label}</span>
    {children}
  </label>
);

interface RowProps {
  open: boolean;
  onToggle: () => void;
  title: React.ReactNode;
  meta?: React.ReactNode;
  muted?: boolean;
  children: React.ReactNode;
}

/** Строка списка, раскрывающаяся в редактор */
export const Row: React.FC<RowProps> = ({
  open,
  onToggle,
  title,
  meta,
  muted,
  children,
}) => (
  <div className="border-b border-slate-100">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`flex w-full cursor-pointer items-center gap-3 py-3.5 text-left hover:bg-slate-50 ${muted ? "opacity-50" : ""}`}
    >
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">
        {title}
      </span>
      {meta && <span className="shrink-0 text-xs text-slate-500">{meta}</span>}
      <ChevronDown
        aria-hidden="true"
        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      />
    </button>
    {open && <div className="space-y-4 pb-6 pt-1">{children}</div>}
  </div>
);
