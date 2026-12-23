import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useTandaConfigStore } from "~entities/tanda-config";
import { Bubble } from "~shared/ui/bubble";

const minutesWord = (n: number) =>
  n % 10 === 1 && n % 100 !== 11
    ? "минуту"
    : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)
      ? "минуты"
      : "минут";

/** Первый вопрос теста с настоящими баллами: видно, что даёт каждый ответ */
const FirstQuestion = () => {
  const question = useTandaConfigStore((s) => s.questions.find((q) => q.enabled));
  const skills = useTandaConfigStore((s) => s.skills);
  const [picked, setPicked] = useState<number | null>(null);
  if (!question) return null;

  const scores = picked === null ? null : question.options[picked].scores;
  const changes = scores
    ? skills
        .map((s) => ({ name: s.name, value: Number(scores[s.id] || 0) }))
        .filter((s) => s.value !== 0)
        .sort((a, b) => b.value - a.value)
    : [];

  return (
    <div className="bg-white px-5 py-6 sm:px-8 sm:py-8">
      <h2 className="font-display text-xl font-semibold leading-snug text-slate-900">
        {question.text}
      </h2>
      <div role="radiogroup" aria-label={question.text} className="mt-4">
        {question.options.map((o, i) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={picked === i}
            onClick={() => setPicked(i)}
            className="group flex w-full cursor-pointer items-center gap-4 py-2.5 text-left leading-snug text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            <Bubble index={i} filled={picked === i} />
            {o.text}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-4 min-h-32 text-sm text-slate-600">
        {changes.length === 0 ? (
          <p>Закрасьте кружок и посмотрите, какие навыки добавит ответ.</p>
        ) : (
          <table className="w-full max-w-xs">
            <tbody>
              {changes.map((c) => (
                <tr key={c.name}>
                  <th scope="row" className="py-1 text-left font-normal text-slate-800">
                    {c.name}
                  </th>
                  <td className="py-1 text-right font-display font-semibold tabular-nums text-slate-900">
                    {c.value > 0 ? `+${c.value}` : `−${-c.value}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export const HomeContent: React.FC = () => {
  const questions = useTandaConfigStore((s) => s.questions);
  const faculties = useTandaConfigStore((s) => s.faculties);

  const enabled = questions.filter((q) => q.enabled);
  const active = faculties.filter((f) => f.enabled);
  const minutes = Math.max(2, Math.ceil(enabled.length * 0.16));
  const hasSavedResult = Boolean(localStorage.getItem("quizResults"));

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <section className="grid gap-10 pb-16 pt-10 lg:grid-cols-2 lg:items-start lg:gap-20 lg:pb-24 lg:pt-20">
        <div>
          <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl">
            Куда поступать после школы?
          </h1>
          <p className="mt-5 max-w-[32rem] text-lg leading-relaxed text-slate-700">
            Ответьте на {enabled.length} вопросов про обычные ситуации. Через {minutes}{" "}
            {minutesWord(minutes)} узнаете, какое из {active.length} направлений вам ближе.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              to="/test"
              className="inline-flex h-13 w-full items-center justify-center rounded-lg bg-sun-400 px-8 text-base font-bold text-ink transition-colors hover:bg-sun-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:w-auto"
            >
              Начать тест
            </Link>
            {hasSavedResult && (
              <Link
                to="/result"
                className="py-2 font-medium text-brand-700 underline underline-offset-4"
              >
                Мой прошлый результат
              </Link>
            )}
          </div>
          <p className="mt-6 max-w-[32rem] text-sm leading-relaxed text-slate-600">
            В конце попросим имя, телефон и школу. Их получат сотрудники Comtehno или МУИТ.
          </p>
        </div>
        <FirstQuestion />
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Направления
        </h2>
        <ul className="mt-6 border-b border-slate-300">
          {active.map((f) => (
            <li key={f.id} className="border-t border-slate-300">
              <details className="group">
                <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-start gap-x-6 gap-y-1 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 md:grid-cols-[1fr_1fr_auto] [&::-webkit-details-marker]:hidden">
                  <span className="font-semibold leading-snug text-slate-900 group-hover:underline group-hover:underline-offset-4">
                    {f.name}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-5 w-5 text-slate-500 transition-transform duration-200 group-open:rotate-180 md:order-last"
                  />
                  <span className="text-sm leading-relaxed text-slate-600">
                    {f.professions.join(", ")}
                  </span>
                </summary>
                <div className="max-w-2xl space-y-2 pb-6 leading-relaxed text-slate-700">
                  <p>{f.description}</p>
                  <p className="text-sm">Учиться: {f.duration.replace(/ · /g, ", ")}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-20 flex flex-wrap items-baseline justify-between gap-3 text-sm text-slate-600">
        <p>«Танда» по-кыргызски значит «выбери».</p>
        <Link to="/admin" className="py-2 transition-colors hover:text-brand-700">
          Вход для сотрудников
        </Link>
      </footer>
    </div>
  );
};
