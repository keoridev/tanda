import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { useTandaConfigStore } from "~entities/tanda-config";

/**
 * Пример вопроса из теста. Ответ двигает полоски навыков:
 * так главная показывает, как работает тест, а не только рассказывает.
 */
const SAMPLE = {
  question: "Друг просит помочь выбрать ноутбук. Что сделаете?",
  options: [
    { text: "Сравню характеристики и цены в таблице", boost: [10, 5, 55, 80] },
    { text: "Узнаю задачи, экран и удобство для человека", boost: [75, 85, 30, 25] },
    { text: "Посмотрю модели вживую и обсужу отзывы", boost: [45, 40, 20, 40] },
  ],
};

const STEPS = [
  ["Отвечаете", "на вопросы про обычные ситуации, без формул и экзаменов"],
  ["Видите свои сильные стороны", "и то, на какие направления они влияют"],
  ["Сравниваете направления", "профессии, зарплаты и программу обучения"],
];

const minutesWord = (n: number) =>
  n % 10 === 1 && n % 100 !== 11
    ? "минуту"
    : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)
      ? "минуты"
      : "минут";

export const HomeContent: React.FC = () => {
  const questions = useTandaConfigStore((s) => s.questions);
  const faculties = useTandaConfigStore((s) => s.faculties);
  const skills = useTandaConfigStore((s) => s.skills);
  const directionsRef = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState(1);
  const [touched, setTouched] = useState(false);
  const [ready, setReady] = useState(false);

  // Единственное самостоятельное движение на странице: полоски вырастают,
  // затем пример сам листает ответы, пока ученик не нажмёт сам.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setPicked((p) => (p + 1) % SAMPLE.options.length), 3200);
    return () => clearInterval(id);
  }, [touched]);

  const enabled = questions.filter((q) => q.enabled);
  const active = faculties.filter((f) => f.enabled);
  const minutes = Math.max(2, Math.ceil(enabled.length * 0.16));
  const hasSavedResult = Boolean(localStorage.getItem("quizResults"));
  const boost = SAMPLE.options[picked].boost;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      {/* Hero: сам вопрос теста вместо картинки */}
      <section className="grid gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-20">
        <div>
          <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.04] tracking-tight text-slate-900 sm:text-6xl">
            Выберите направление, которое <span className="mark">вам подходит</span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-slate-700">
            «Танда» по-кыргызски значит «выбери». Ответьте на {enabled.length}{" "}
            вопросов о себе, это займёт около {minutes} {minutesWord(minutes)}, и тест покажет, какие
            направления вам ближе и почему.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/test"
              className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-sun-400 px-7 text-base font-bold text-ink transition-colors hover:bg-[#e6b520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:w-auto"
            >
              Начать тест
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() =>
                directionsRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex h-13 w-full cursor-pointer items-center justify-center rounded-lg px-4 text-base font-semibold text-brand-700 underline decoration-brand-200 decoration-2 underline-offset-[6px] transition-colors hover:decoration-brand-600 sm:w-auto"
            >
              Посмотреть направления
            </button>
          </div>

          {hasSavedResult && (
            <Link
              to="/result"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 underline underline-offset-4"
            >
              Открыть мой результат
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <div className="rounded-xl border border-slate-300/80 bg-white p-5 shadow-[6px_6px_0_0_var(--color-ink)] sm:p-7">
          <p className="font-display text-lg font-semibold leading-snug text-slate-900">
            {SAMPLE.question}
          </p>
          <div role="radiogroup" aria-label="Пример вопроса" className="mt-4 space-y-2">
            {SAMPLE.options.map((o, i) => (
              <button
                key={o.text}
                type="button"
                role="radio"
                aria-checked={picked === i}
                onClick={() => {
                  setTouched(true);
                  setPicked(i);
                }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-[15px] leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${
                  picked === i
                    ? "border-brand-600 bg-brand-50 text-slate-900"
                    : "border-slate-200 text-slate-700 hover:border-slate-400"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    picked === i ? "border-brand-600" : "border-slate-300"
                  }`}
                >
                  {picked === i && (
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
                  )}
                </span>
                {o.text}
              </button>
            ))}
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="mb-3 text-sm text-slate-600" aria-live="polite">
              Так ответ меняет ваши навыки:
            </p>
            <div className="space-y-3">
              {skills.slice(0, 4).map((skill, i) => (
                <div key={skill.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-slate-800">{skill.name}</span>
                    <span className="font-display tabular-nums text-slate-600">
                      {boost[i]}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-600 transition-[width] duration-700 ease-out motion-reduce:transition-none"
                      style={{ width: ready ? `${boost[i]}%` : "0%" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Порядок действий: это действительно последовательность */}
      <ol className="grid gap-6 border-y border-slate-300 py-8 md:grid-cols-3 md:gap-10">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex gap-4">
            <span className="font-display text-3xl font-bold leading-none text-brand-600">
              {i + 1}
            </span>
            <p className="text-slate-700">
              <b className="block font-display text-slate-900">{title}</b>
              {text}
            </p>
          </li>
        ))}
      </ol>

      {/* Направления: список с разделителями, без картинок и карточек */}
      <section ref={directionsRef} className="scroll-mt-20 pt-16 sm:pt-24">
        <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Куда можно поступить
        </h2>
        <p className="mt-2 max-w-xl text-slate-600">
          {active.length} направлений. Нажмите на любое, чтобы прочитать описание и срок обучения.
        </p>

        <ul className="mt-8 grid gap-x-12 lg:grid-cols-2">
          {active.map((f) => (
            <li key={f.id} className="border-t border-slate-300">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-start gap-4 px-2 py-5 transition-colors hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 [&::-webkit-details-marker]:hidden">
                  <span className="flex h-12 w-14 shrink-0 items-center justify-center rounded-lg bg-ink font-display text-xs font-bold text-white">
                    {f.code}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-semibold leading-snug text-slate-900">
                      {f.name}
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-slate-600">
                      {f.professions.join(", ")}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <div className="space-y-2 pb-5 pl-[4.5rem] pr-11 text-sm leading-relaxed text-slate-700">
                  <p>{f.description}</p>
                  <p className="font-semibold text-slate-900">{f.duration}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      {/* Единственный тёмный блок на странице */}
      <section className="mt-20 grid gap-10 rounded-2xl bg-ink px-6 py-12 text-white sm:px-12 sm:py-16 md:grid-cols-[1.1fr_0.9fr] md:items-center">
        <div>
          <h2 className="max-w-xl font-display text-3xl font-bold leading-tight sm:text-4xl">
            Узнайте своё направление за {minutes} {minutesWord(minutes)}
          </h2>
          <p className="mt-3 max-w-lg text-brand-100">
            Имя и телефон понадобятся только в конце, чтобы открыть результат.
          </p>
          <Link
            to="/test"
            className="mt-8 inline-flex h-13 items-center gap-2 rounded-lg bg-sun-400 px-8 text-base font-bold text-ink transition-colors hover:bg-[#e6b520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            Начать тест
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div>
          <p className="font-display font-semibold">В конце вы получите</p>
          <ul className="mt-3 divide-y divide-white/15 border-y border-white/15 text-brand-100">
            {[
              `Процент совпадения с каждым из ${active.length} направлений`,
              "Радар ваших сильных сторон",
              "Профессии, зарплаты и программу обучения",
            ].map((t) => (
              <li key={t} className="flex gap-3 py-3">
                <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-sun-400" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-slate-300 pt-6 text-sm text-slate-600">
        <span>
          <strong className="font-display font-bold text-slate-900">TANDA</strong>{" "}
          Профориентация Комтехно
        </span>
        <Link
          to="/admin"
          className="font-medium transition-colors hover:text-brand-700"
        >
          Вход для сотрудников
        </Link>
      </footer>
    </div>
  );
};
