import { ChevronRight } from "lucide-react";
import { FacultyMatchResult } from "~entities/tanda-config";
import { DirectionVisual } from "~shared/ui/direction-visual";

/** Отдельный блок с чётко выделенными кликабельными строками направлений */
export const PullChart = ({
  matches,
  selectedId,
  onSelect,
}: {
  matches: FacultyMatchResult[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) => (
  <section
    id="chart"
    className="scroll-mt-32 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
  >
    <h2 className="font-display text-xl font-bold text-gray-900 sm:text-2xl">
      Куда вас тянет
    </h2>
    <p className="mt-1 mb-5 text-sm text-gray-500">
      Нажмите на любое направление, чтобы открыть подробности ниже.
    </p>

    <ol className="space-y-2.5">
      {matches.map((m, i) => {
        const active = m.faculty.id === selectedId;
        const isTop = i === 0;
        return (
          <li key={m.faculty.id}>
            <button
              type="button"
              onClick={() => onSelect(m.faculty.id)}
              aria-pressed={active}
              className={`group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 rounded-xl border-2 p-3 text-left transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:grid-cols-[auto_minmax(0,260px)_1fr_auto] sm:gap-x-4 ${
                active
                  ? "border-brand-600 bg-brand-50/60"
                  : "border-gray-200 bg-gray-50/50 hover:border-brand-600 hover:bg-white"
              }`}
            >
              <DirectionVisual
                id={m.faculty.id}
                code={m.faculty.code}
                size="sm"
                className="!h-11 !w-11 !justify-center !p-1.5 [&>span:last-child]:hidden [&>div]:justify-center [&>div>span:last-child]:hidden"
              />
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
              <span className="inline-flex items-center gap-1 font-mono text-base font-bold tabular-nums text-gray-900 sm:text-lg">
                <span>{m.matchPercent}%</span>
                <ChevronRight className="h-4 w-4 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-700" />
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  </section>
);
