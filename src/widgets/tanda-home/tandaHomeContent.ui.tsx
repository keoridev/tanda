import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useTandaConfigStore } from "~entities/tanda-config";
import { AnswerTiles } from "~shared/ui/answer-tiles";
import { DirectionIcon } from "~shared/ui/direction-icon";
import { EASE } from "~shared/ui/motion";
import { tone } from "~shared/ui/tones";

const minutesWord = (n: number) =>
  n % 10 === 1 && n % 100 !== 11
    ? "минуту"
    : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)
      ? "минуты"
      : "минут";

const H2 = "font-display text-2xl font-bold leading-snug text-slate-900 sm:text-3xl";

/** Первый вопрос теста с настоящими баллами: видно, что даёт каждый ответ */
const FirstQuestion = () => {
  const question = useTandaConfigStore((s) => s.questions.find((q) => q.enabled));
  const skills = useTandaConfigStore((s) => s.skills);
  const [picked, setPicked] = useState<string | null>(null);
  if (!question) return null;

  const scores = question.options.find((o) => o.id === picked)?.scores;
  const top = Math.max(
    1,
    ...question.options.flatMap((o) => skills.map((s) => Math.abs(Number(o.scores[s.id] || 0)))),
  );

  return (
    <section>
      <h2 className={H2}>Попробуйте первый вопрос</h2>
      <p className="box mt-5 bg-violet p-5 font-display text-lg font-bold leading-snug text-white sm:p-8 sm:text-2xl">
        {question.text}
      </p>
      <div className="mt-4 sm:mt-6">
        <AnswerTiles
          label={question.text}
          options={question.options.map((o) => ({ value: o.id, text: o.text }))}
          selected={picked}
          onSelect={setPicked}
        />
      </div>
      <div className="box mt-6 bg-white p-5 sm:p-7">
        <p className="font-bold text-slate-900">
          {scores ? "Вот что добавит этот ответ" : "Выберите ответ, и шкалы сдвинутся"}
        </p>
        <ul aria-live="polite" className="mt-4 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((s) => {
            const value = Number(scores?.[s.id] || 0);
            return (
              <li key={s.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
                <span className="font-medium text-slate-900">{s.name}</span>
                <span className="font-display font-bold tabular-nums text-slate-900">
                  {value > 0 ? `+${value}` : value < 0 ? `−${-value}` : "0"}
                </span>
                <span
                  aria-hidden="true"
                  className="relative col-span-2 h-4 overflow-hidden rounded-full border-2 border-[var(--line)]"
                >
                  <motion.span
                    className={`absolute inset-0 origin-left ${value < 0 ? "bg-coral" : "bg-violet"}`}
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
    <div className="mx-auto max-w-6xl space-y-14 px-4 pb-10 pt-5 sm:space-y-20 sm:px-6 sm:pt-10">
      <section className="grid gap-5 sm:gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="box flex flex-col justify-center bg-violet p-6 text-white sm:p-10">
          <h1 className="font-display text-[1.9rem] font-extrabold leading-tight sm:text-5xl sm:leading-[1.15]">
            Куда поступать после школы?
          </h1>
          <p className="mt-4 max-w-xl leading-relaxed sm:mt-6 sm:text-xl">
            Ответьте на {enabled.length} вопросов про обычные ситуации. Через {minutes}{" "}
            {minutesWord(minutes)} узнаете, какое из {active.length} направлений вам ближе.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 sm:mt-8">
            <Link
              to="/test"
              viewTransition
              className="pop inline-flex h-14 w-full items-center justify-center bg-lemon px-10 text-lg font-bold text-night sm:w-auto"
            >
              Начать тест
            </Link>
            {hasSavedResult && (
              <Link to="/result" viewTransition className="py-2 font-bold underline underline-offset-4">
                Мой прошлый результат
              </Link>
            )}
          </div>
        </div>
        <ul aria-hidden="true" className="grid grid-cols-4 gap-3 lg:grid-cols-2 lg:gap-4">
          {active.slice(0, 8).map((f, i) => (
            <motion.li
              key={f.id}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.15 + i * 0.06, ease: EASE }}
              className={`box-sm flex aspect-square flex-col items-center justify-center gap-2 text-night lg:aspect-auto lg:min-h-24 ${tone(i)}`}
            >
              <DirectionIcon id={f.id} className="h-7 w-7 lg:h-9 lg:w-9" />
              <span className="text-xs font-bold sm:text-sm">{f.code}</span>
            </motion.li>
          ))}
        </ul>
      </section>

      <FirstQuestion />

      <section>
        <h2 className={H2}>Направления</h2>
        <ul className="mt-5 grid items-start gap-4 md:grid-cols-2">
          {active.map((f, i) => (
            <li key={f.id}>
              <details className="box-sm group bg-white">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-3 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600 sm:p-4 [&::-webkit-details-marker]:hidden">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-night text-night ${tone(i)}`}
                  >
                    <DirectionIcon id={f.id} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-snug text-slate-900 [overflow-wrap:anywhere]">
                      {f.name}
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-slate-600">
                      {f.professions.join(", ")}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 text-slate-900 transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <div className="space-y-2 px-4 pb-5 pt-1 leading-relaxed text-slate-700">
                  <p>{f.description}</p>
                  <p className="text-sm font-bold">Учиться: {f.duration.replace(/ · /g, ", ")}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <footer className="box-sm flex flex-wrap items-center justify-between gap-x-10 gap-y-3 bg-white p-5 text-sm text-slate-700">
        <p className="max-w-xl leading-relaxed">
          «Танда» по-кыргызски значит «выбери». В конце теста попросим имя, телефон и школу: их
          получат сотрудники Comtehno или МУИТ.
        </p>
        <Link to="/admin" className="py-2 font-bold underline underline-offset-4">
          Вход для сотрудников
        </Link>
      </footer>
    </div>
  );
};
