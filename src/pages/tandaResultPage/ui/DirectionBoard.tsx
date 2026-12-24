import { useState } from "react";
import { Meter } from "~shared/ui/motion";
import { DirectionIcon } from "~shared/ui/direction-icon";
import { tone } from "~shared/ui/tones";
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
    <section id="chart" className="scroll-mt-40">
      <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Все направления</h2>
      <p className="mt-2 text-slate-600">Нажмите на направление, чтобы прочитать о нём.</p>
      <ol className="mt-5 grid gap-4 lg:grid-cols-2">
        {rows.map((m, i) => {
          const on = m.faculty.id === selectedId;
          return (
            <li key={m.faculty.id}>
              <button
                type="button"
                onClick={() => onSelect(m.faculty.id)}
                aria-pressed={on}
                className={`box-sm flex h-full w-full cursor-pointer items-center gap-3 p-3 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600 sm:gap-4 sm:p-4 ${
                  on ? "bg-lilac text-night" : "bg-white text-slate-900"
                }`}
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-night text-night ${tone(i)}`}
                >
                  <DirectionIcon id={m.faculty.id} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug [overflow-wrap:anywhere]">
                    {m.faculty.name}
                  </span>
                  <Meter
                    value={m.matchPercent}
                    delay={(i % SHORT) * 0.07}
                    track="rounded-full border-2 border-night bg-[#fff]"
                    fill="bg-violet"
                    className="mt-2 h-3.5"
                  />
                </span>
                <span className="shrink-0 font-display text-lg font-bold tabular-nums sm:text-xl">
                  {m.matchPercent}%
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
          className="pop mt-5 h-12 w-full cursor-pointer bg-white px-6 font-bold text-slate-900 sm:w-auto"
        >
          {all ? "Свернуть список" : `Показать ещё ${matches.length - SHORT}`}
        </button>
      )}
    </section>
  );
};
