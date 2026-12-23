import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useTandaConfigStore } from "~entities/tanda-config";
import { Bubble } from "~shared/ui/bubble";
import { EASE } from "~shared/ui/motion";
import { AnswerSheet } from "./AnswerSheet";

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
  const top = Math.max(
    1,
    ...question.options.flatMap((o) => skills.map((s) => Math.abs(Number(o.scores[s.id] || 0)))),
  );

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-24 lg:py-28">
      <div>
        <h2 className="max-w-xl font-display text-2xl font-bold leading-tight text-slate-900 sm:text-4xl">
          {question.text}
        </h2>
        <div role="radiogroup" aria-label={question.text} className="mt-6">
          {question.options.map((o, i) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={picked === i}
              onClick={() => setPicked(i)}
              className="group flex w-full cursor-pointer items-center gap-4 py-3 text-left text-lg leading-snug text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              <Bubble index={i} filled={picked === i} />
              {o.text}
            </button>
          ))}
        </div>
      </div>
      <div className="self-end">
        <p className="mb-5 text-slate-600">
          {scores ? "Вот что добавит этот ответ:" : "Закрасьте кружок, и шкалы сдвинутся."}
        </p>
        <ul aria-live="polite" className="space-y-3">
          {skills.map((s) => {
            const value = Number(scores?.[s.id] || 0);
            return (
              <li key={s.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
                <span className="text-slate-900">{s.name}</span>
                <span className="font-display font-semibold tabular-nums text-slate-900">
                  {value > 0 ? `+${value}` : value < 0 ? `−${-value}` : "0"}
                </span>
                <span aria-hidden="true" className="relative col-span-2 h-2 overflow-hidden bg-slate-200">
                  <motion.span
                    className={`absolute inset-0 origin-left ${value < 0 ? "bg-slate-400" : "bg-brand-600"}`}
                    initial={false}
                    animate={{ scaleX: Math.abs(value) / top }}
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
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
    <div className="pb-10">
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pb-14 lg:pt-16">
        <h1 className="font-display text-[2.75rem] font-extrabold leading-none tracking-tight text-slate-900 sm:text-7xl lg:text-[6.5rem]">
          Куда поступать после школы?
        </h1>
        <div className="mt-7 grid gap-7 lg:mt-10 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-24">
          <p className="max-w-xl text-lg leading-relaxed text-slate-700 sm:text-xl">
            Ответьте на {enabled.length} вопросов про обычные ситуации. Через {minutes}{" "}
            {minutesWord(minutes)} узнаете, какое из {active.length} направлений вам ближе.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              to="/test"
              viewTransition
              className="inline-flex h-14 w-full items-center justify-center rounded-full bg-sun-400 px-10 text-lg font-bold text-ink transition-[background-color,transform] hover:bg-sun-500 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:w-auto"
            >
              Начать тест
            </Link>
            {hasSavedResult && (
              <Link
                to="/result"
                viewTransition
                className="py-2 font-medium text-brand-700 underline underline-offset-4"
              >
                Мой прошлый результат
              </Link>
            )}
          </div>
        </div>
      </section>

      <AnswerSheet count={enabled.length} />

      <FirstQuestion />

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-4xl">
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

      <footer className="mx-auto mt-20 flex max-w-6xl flex-wrap items-baseline justify-between gap-x-10 gap-y-3 px-4 text-sm text-slate-600 sm:px-6">
        <p className="max-w-xl leading-relaxed">
          «Танда» по-кыргызски значит «выбери». В конце теста попросим имя, телефон и школу: их
          получат сотрудники Comtehno или МУИТ.
        </p>
        <Link to="/admin" className="py-2 transition-colors hover:text-brand-700">
          Вход для сотрудников
        </Link>
      </footer>
    </div>
  );
};
