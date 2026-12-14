import { FacultyMatchResult } from "~entities/tanda-config";
import { getDirectionInfo, getDirectionMeta } from "../directionInfo";

/** Общий график: к каким направлениям тянет сильнее */
export const PullChart = ({
  matches,
  onSelect,
}: {
  matches: FacultyMatchResult[];
  onSelect: (id: string) => void;
}) => (
  <section className="rounded-3xl bg-white p-5 sm:p-8">
    <h2 className="font-display text-2xl font-bold text-gray-900">
      Куда вас <span className="mark">тянет</span>
    </h2>
    <p className="mb-6 text-gray-600">
      Совпадение с каждым направлением. Нажмите на строку, чтобы узнать о нём.
    </p>
    <ul className="space-y-1">
      {matches.map((m, i) => (
        <li key={m.faculty.id}>
          <button
            type="button"
            onClick={() => onSelect(m.faculty.id)}
            className="grid w-full cursor-pointer grid-cols-1 items-center gap-x-4 gap-y-1 rounded-xl px-2 py-2 text-left hover:bg-surface sm:grid-cols-[240px_1fr]"
          >
            <span
              className={`text-sm leading-snug ${i === 0 ? "font-bold text-gray-900" : "text-gray-700"}`}
            >
              {m.faculty.name}
            </span>
            <span className="flex items-center gap-3">
              <span className="h-7 flex-1 overflow-hidden rounded-lg bg-surface">
                <span
                  className="block h-full origin-left rounded-lg motion-safe:animate-[grow_.9s_ease-out]"
                  style={{
                    width: `${m.matchPercent}%`,
                    backgroundColor: getDirectionMeta(m.faculty.id).color,
                  }}
                />
              </span>
              <span className="w-12 text-right font-display font-bold tabular-nums text-gray-900">
                {m.matchPercent}%
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  </section>
);

/** Карточки направлений: кем быть, что используют, где работают */
export const DirectionCards = ({
  matches,
  selectedId,
  onSelect,
}: {
  matches: FacultyMatchResult[];
  selectedId: string;
  onSelect: (id: string) => void;
}) => (
  <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {matches.map(({ faculty, matchPercent }) => {
      const meta = getDirectionMeta(faculty.id);
      const { salary } = getDirectionInfo(faculty.id);
      const active = faculty.id === selectedId;
      return (
        <li
          key={faculty.id}
          className={`flex flex-col overflow-hidden rounded-3xl bg-white ${active ? "ring-4 ring-sun-400" : ""}`}
        >
          <div
            className="flex min-h-56 flex-col justify-between gap-4 p-5 text-white"
            style={{ backgroundColor: meta.color }}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-gray-900">
                {matchPercent}% ваше
              </span>
              <img
                src={faculty.image}
                alt=""
                loading="lazy"
                className="h-24 w-24 shrink-0 rounded-2xl bg-white object-contain p-1.5"
              />
            </div>
            <h3 className="font-display text-lg font-bold leading-snug">
              {faculty.name}
            </h3>
          </div>
          <div className="flex flex-1 flex-col gap-4 p-5 text-sm">
            <p className="text-gray-700">{faculty.professions.join(", ")}</p>
            <div>
              <p className="mb-1.5 text-gray-500">Что используют</p>
              <ul className="flex flex-wrap gap-1.5">
                {meta.tools.map((t) => (
                  <li key={t} className="rounded-md bg-surface px-2 py-1 text-gray-800">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1 text-gray-500">Где работают</p>
              <p className="text-gray-800">{meta.places.join(", ")}</p>
            </div>
            {salary && (
              <p className="text-gray-500">
                Зарплата от{" "}
                <b className="font-display text-lg text-gray-900">
                  {salary.salaryBeginner.toLocaleString("ru-RU")} сом
                </b>
              </p>
            )}
            <button
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(faculty.id)}
              className="mt-auto cursor-pointer rounded-xl border-2 py-2.5 font-semibold hover:bg-surface"
              style={{ borderColor: meta.color, color: meta.color }}
            >
              Подробнее
            </button>
          </div>
        </li>
      );
    })}
  </ul>
);
