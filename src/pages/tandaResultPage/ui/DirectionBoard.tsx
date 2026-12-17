import { FacultyMatchResult } from "~entities/tanda-config";
import { getDirectionMeta } from "../directionInfo";

/** График: к каким направлениям тянет сильнее. Всё видно сразу, без кликов. */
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
    className="scroll-mt-20 rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-8"
  >
    <h2 className="font-display text-2xl font-bold text-slate-900">
      Куда вас тянет
    </h2>
    <p className="mt-1 mb-6 text-slate-600">
      Процент совпадения с каждым направлением. Нажмите на строку, чтобы
      узнать о нём подробнее.
    </p>

    <ol className="space-y-2">
      {matches.map((m, i) => {
        const meta = getDirectionMeta(m.faculty.id);
        const active = m.faculty.id === selectedId;
        return (
          <li key={m.faculty.id}>
            <button
              type="button"
              onClick={() => onSelect(m.faculty.id)}
              aria-pressed={active}
              className={`grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:grid-cols-[auto_minmax(0,260px)_1fr_auto] sm:gap-x-4 ${
                active
                  ? "border-slate-900 bg-slate-50"
                  : "border-transparent hover:bg-slate-50"
              }`}
            >
              <img
                src={m.faculty.image}
                alt=""
                loading="lazy"
                className="h-12 w-12 rounded-xl border border-slate-100 bg-white object-contain p-1"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-snug text-slate-900">
                  {m.faculty.name}
                </span>
                {i === 0 && (
                  <span className="mt-0.5 block text-xs font-semibold text-amber-700">
                    Лучшее совпадение
                  </span>
                )}
              </span>
              <span className="col-span-3 order-last h-3.5 overflow-hidden rounded-full bg-slate-100 sm:order-none sm:col-span-1">
                <span
                  className="block h-full origin-left rounded-full motion-safe:animate-[grow_.9s_ease-out]"
                  style={{
                    width: `${m.matchPercent}%`,
                    backgroundColor: meta.color,
                  }}
                />
              </span>
              <span className="font-display text-xl font-bold tabular-nums text-slate-900 sm:w-16 sm:text-right sm:text-2xl">
                {m.matchPercent}%
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  </section>
);
