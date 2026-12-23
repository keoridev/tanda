import { useState } from "react";
import { FacultyMatchResult } from "~entities/tanda-config";

const SHORT = 4;

/** Все направления по убыванию совпадения */
export const PullChart = ({
  matches,
  selectedId,
  onSelect,
}: {
  matches: FacultyMatchResult[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) => {
  const [all, setAll] = useState(
    () => matches.findIndex((m) => m.faculty.id === selectedId) >= SHORT,
  );
  const rows = all ? matches : matches.slice(0, SHORT);
  return (
  <section id="chart" className="scroll-mt-32 py-6 sm:scroll-mt-36">
    <h2 className="font-display text-2xl font-bold text-slate-900">Все направления</h2>
    <ol className="mt-4 border-b border-slate-300">
      {rows.map((m) => (
        <li key={m.faculty.id} className="border-t border-slate-300">
          <button
            type="button"
            onClick={() => onSelect(m.faculty.id)}
            aria-pressed={m.faculty.id === selectedId}
            className="group grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:grid-cols-[1fr_12rem_3rem]"
          >
            <span className="font-medium leading-snug text-slate-900 group-hover:underline group-hover:underline-offset-4">
              {m.faculty.name}
            </span>
            <span className="order-last col-span-2 h-1.5 bg-slate-200 sm:order-none sm:col-span-1">
              <span
                className="block h-full bg-brand-600"
                style={{ width: `${m.matchPercent}%` }}
              />
            </span>
            <span className="text-right font-display font-semibold tabular-nums text-slate-900">
              {m.matchPercent}%
            </span>
          </button>
        </li>
      ))}
    </ol>
    {matches.length > SHORT && (
      <button
        type="button"
        onClick={() => setAll((v) => !v)}
        aria-expanded={all}
        className="mt-2 h-11 cursor-pointer font-medium text-brand-700 underline underline-offset-4"
      >
        {all ? "Свернуть список" : `Показать ещё ${matches.length - SHORT}`}
      </button>
    )}
  </section>
  );
};
