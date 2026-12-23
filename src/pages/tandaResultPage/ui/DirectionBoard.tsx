import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { FacultyMatchResult } from "~entities/tanda-config";

const SHORT = 4;

/** Отдельный блок с чётко выделенными кликабельными строками направлений */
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
  <section
    id="chart"
    className="scroll-mt-32 sm:scroll-mt-36 rounded-xl border border-slate-300 bg-white p-5 sm:p-8"
  >
    <h2 className="font-display text-xl font-bold text-gray-900 sm:text-2xl">
      Как подходят все направления
    </h2>
    <p className="mt-1 mb-5 text-sm text-gray-500">
      Нажмите на направление, чтобы прочитать о нём ниже.
    </p>

    <ol className="space-y-2.5">
      {rows.map((m, i) => {
        const active = m.faculty.id === selectedId;
        const isTop = i === 0;
        return (
          <li key={m.faculty.id}>
            <button
              type="button"
              onClick={() => onSelect(m.faculty.id)}
              aria-pressed={active}
              className={`group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:grid-cols-[auto_minmax(0,260px)_1fr_auto] sm:gap-x-4 ${
                active
                  ? "border-brand-600 bg-brand-50"
                  : "border-slate-300 bg-white hover:border-brand-600"
              }`}
            >
              <span className="flex h-11 w-14 items-center justify-center rounded-lg bg-ink font-display text-xs font-bold text-white">
                {m.faculty.code}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-snug text-gray-900">
                  {m.faculty.name}
                </span>
                {isTop && (
                  <span className="mt-0.5 block text-xs font-semibold text-brand-700">
                    Лучшее совпадение
                  </span>
                )}
              </span>
              <span className="col-span-3 order-last h-2.5 overflow-hidden rounded-full bg-gray-200 sm:order-none sm:col-span-1">
                <span
                  className={`block h-full origin-left rounded-full ${
                    isTop || active ? "bg-brand-600" : "bg-gray-400"
                  }`}
                  style={{ width: `${m.matchPercent}%` }}
                />
              </span>
              <span className="inline-flex items-center gap-1 font-display text-base font-bold tabular-nums text-gray-900 sm:text-lg">
                <span>{m.matchPercent}%</span>
                <ChevronRight className="h-4 w-4 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-700" />
              </span>
            </button>
          </li>
        );
      })}
    </ol>
    {matches.length > SHORT && (
      <button
        type="button"
        onClick={() => setAll((v) => !v)}
        aria-expanded={all}
        className="mt-4 h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition-colors hover:border-brand-600 sm:w-auto sm:px-6"
      >
        {all ? "Свернуть список" : `Показать ещё ${matches.length - SHORT}`}
      </button>
    )}
  </section>
  );
};
