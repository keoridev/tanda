import { ArrowRight } from "lucide-react";
import { FacultyMatchResult } from "~entities/tanda-config";
import { getDirectionInfo } from "../directionInfo";

/** Чистый рейтинг всех направлений без обрезки названий и цветового шума */
export const PullChart = ({
  matches,
  selectedId,
  onSelect,
}: {
  matches: FacultyMatchResult[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-7">
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Сравнение всех направлений
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Нажмите на любое направление, чтобы открыть программу, зарплаты и навыки.
        </p>
      </div>
      <span className="font-mono text-xs font-medium text-slate-500">
        Всего: {matches.length}
      </span>
    </div>

    <ul className="divide-y divide-slate-100">
      {matches.map((m, i) => {
        const isSelected = m.faculty.id === selectedId;
        const isTop = i === 0;
        const { salary } = getDirectionInfo(m.faculty.id);

        return (
          <li key={m.faculty.id}>
            <button
              type="button"
              onClick={() => onSelect(m.faculty.id)}
              className={`group flex w-full cursor-pointer flex-col gap-3 rounded-xl px-3 py-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:flex-row sm:items-center sm:justify-between ${
                isSelected ? "bg-brand-50/70" : "hover:bg-slate-50"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                    isTop
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 leading-snug">
                      {m.faculty.name}
                    </span>
                    {isTop && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200/70">
                        Топ-1
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {m.faculty.professions.join(" · ")}
                    {salary && (
                      <>
                        {" · "}
                        <span className="font-mono text-slate-700">
                          от {salary.salaryBeginner.toLocaleString("ru-RU")} сом
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-9 sm:w-56 sm:shrink-0 sm:pl-0">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isTop || isSelected ? "bg-brand-600" : "bg-slate-400"
                    }`}
                    style={{ width: `${m.matchPercent}%` }}
                  />
                </div>
                <span className="w-10 text-right font-mono text-sm font-bold tabular-nums text-slate-900">
                  {m.matchPercent}%
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  </section>
);
