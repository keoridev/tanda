import React from "react";

export const Field: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <label className="block">
    <span className="mb-1 block text-xs text-gray-500">{label}</span>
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
  <div className="border-b border-gray-100">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`flex w-full cursor-pointer items-center gap-3 py-3 text-left hover:bg-gray-50 ${muted ? "opacity-50" : ""}`}
    >
      <span className="min-w-0 flex-1 truncate text-sm text-gray-900">
        {title}
      </span>
      {meta && <span className="shrink-0 text-xs text-gray-400">{meta}</span>}
      <span className="w-4 shrink-0 text-center text-gray-400">
        {open ? "−" : "+"}
      </span>
    </button>
    {open && <div className="space-y-4 pb-6 pt-1">{children}</div>}
  </div>
);
