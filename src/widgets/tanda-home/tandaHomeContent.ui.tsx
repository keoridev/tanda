import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useTandaConfigStore } from "~entities/tanda-config";
import { DirectionVisual } from "~shared/ui/direction-visual";

/** Шаг: единый визуальный контейнер сверху, номер и текст снизу */
const Step = ({
  number,
  title,
  text,
  children,
}: {
  number: number;
  title: string;
  text: string;
  children: React.ReactNode;
}) => (
  <li className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
    <div
      aria-hidden="true"
      className="flex min-h-[196px] flex-1 flex-col justify-center border-b border-slate-100 bg-brand-50/55 p-5"
    >
      {children}
    </div>
    <div className="flex items-start gap-3.5 p-5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-600 font-display text-sm font-bold text-white">
        {number}
      </span>
      <div>
        <p className="font-display font-bold text-slate-900">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
      </div>
    </div>
  </li>
);

const SAMPLE_OPTIONS = [
  { key: "A", text: "Сравню характеристики и цены в таблице" },
  { key: "B", text: "Узнаю задачи, экран и удобство для человека", active: true },
  { key: "C", text: "Посмотрю модели вживую и обсужу отзывы" },
];

export const HomeContent: React.FC = () => {
  const questions = useTandaConfigStore((s) => s.questions);
  const faculties = useTandaConfigStore((s) => s.faculties);
  const skills = useTandaConfigStore((s) => s.skills);
  const directionsRef = useRef<HTMLElement>(null);

  const enabled = questions.filter((q) => q.enabled);
  const active = faculties.filter((f) => f.enabled);
  const minutes = Math.max(2, Math.ceil(enabled.length * 0.16));
  const hasSavedResult = Boolean(localStorage.getItem("quizResults"));

  const facts = [
    [String(enabled.length), "вопросов о жизни"],
    [`~${minutes}`, "минуты на тест"],
    [String(active.length), "направлений"],
  ];

  const barColors = ["#059669", "#10B981", "#34D399", "#6EE7B7"];

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 pb-12 sm:px-6 sm:space-y-20">
      {/* Hero */}
      <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 md:grid-cols-[1.1fr_0.9fr] md:items-center lg:p-12">
        <div>
          <h1 className="font-display font-extrabold leading-[1.05] tracking-tight text-slate-900">
            <span className="block text-6xl sm:text-7xl">
              TAN<span className="text-brand-600">DA</span>
            </span>
            <span className="mt-2 block text-2xl font-bold sm:text-3xl">
              выбери своё направление
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-700">
            «Танда» по-кыргызски значит <b className="mark">«выбери»</b>. Ответьте
            на 18 простых вопросов о себе, и вы узнаете, какое направление вам
            ближе и почему.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/test"
              className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 text-base font-bold text-white transition-colors hover:bg-brand-700 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:w-auto"
            >
              Начать тест
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() =>
                directionsRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex h-13 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-300 px-6 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:w-auto"
            >
              Все направления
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

          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-slate-200 pt-6">
            {facts.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="font-display text-3xl font-bold text-slate-900">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <img
          src="/tanda/HeaderImg.svg"
          alt=""
          className="mx-auto hidden max-h-96 w-full object-contain md:block"
        />
      </section>

      {/* Как это работает */}
      <section>
        <h2 className="mb-6 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Как это работает
        </h2>
        <ol className="grid gap-5 md:grid-cols-3">
          <Step
            number={1}
            title="Выбираете ответ"
            text="Обычные жизненные ситуации, без формул и экзаменов."
          >
            <div className="space-y-2 text-xs">
              <p className="font-semibold leading-snug text-slate-900">
                Друг просит помочь выбрать ноутбук. Что сделаете?
              </p>
              {SAMPLE_OPTIONS.map((o) => (
                <p
                  key={o.key}
                  className={`rounded-lg border px-2.5 py-2 leading-snug ${
                    o.active
                      ? "border-brand-600 bg-white font-medium text-slate-900 shadow-2xs"
                      : "border-slate-200/70 bg-white/75 text-slate-600"
                  }`}
                >
                  <span
                    className={`mr-1.5 font-display font-bold ${
                      o.active ? "text-brand-600" : "text-slate-400"
                    }`}
                  >
                    {o.key}.
                  </span>
                  {o.text}
                </p>
              ))}
            </div>
          </Step>

          <Step
            number={2}
            title="Видите сильные стороны"
            text="Показываем баланс ваших навыков и на что они влияют."
          >
            <div className="space-y-3">
              {skills.slice(0, 4).map((skill, i) => (
                <div key={skill.id}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-slate-800">
                      {skill.name}
                    </span>
                    <span className="font-display text-slate-500">
                      {[90, 74, 56, 38][i]}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white ring-1 ring-slate-200/70">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${[90, 74, 56, 38][i]}%`,
                        backgroundColor: barColors[i % barColors.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Step>

          <Step
            number={3}
            title="Делаете выбор"
            text="Сравниваете направления, профессии, зарплаты и программу."
          >
            <div className="grid grid-cols-2 gap-2.5">
              {active.slice(0, 4).map((f) => (
                <DirectionVisual
                  key={f.id}
                  id={f.id}
                  code={f.code}
                  size="sm"
                />
              ))}
            </div>
          </Step>
        </ol>
      </section>

      {/* Куда можно поступить */}
      <section ref={directionsRef} className="scroll-mt-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Куда можно поступить
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Нажмите на любое направление, чтобы прочитать описание и срок обучения.
            </p>
          </div>
        </div>

        <ul className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {active.map((f) => (
            <li
              key={f.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all duration-200 hover:border-brand-400 hover:shadow-md"
            >
              <details className="group">
                <summary className="cursor-pointer list-none focus-visible:outline-none">
                  <DirectionVisual id={f.id} code={f.code} size="md" />
                  <span className="block p-4">
                    <span className="block font-display text-[15px] font-bold leading-snug text-slate-900">
                      {f.name}
                    </span>
                    <span className="mt-2 block text-xs leading-relaxed text-slate-500">
                      {f.professions.join(" · ")}
                    </span>
                    <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                      <span className="group-open:hidden">Подробнее</span>
                      <span className="hidden group-open:inline">Свернуть</span>
                      <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-open:rotate-180" />
                    </span>
                  </span>
                </summary>
                <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 text-xs leading-relaxed text-slate-700">
                  <p>{f.description}</p>
                  <p className="font-medium text-slate-500">{f.duration}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center sm:px-10">
        <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Готовы узнать своё направление?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          {enabled.length} вопросов, около {minutes} минут. В конце вы увидите, к каким направлениям вас тянет, в процентах.
        </p>
        <Link
          to="/test"
          className="mt-6 inline-flex h-13 items-center gap-2 rounded-xl bg-brand-600 px-8 text-base font-bold text-white transition-colors hover:bg-brand-700"
        >
          Начать тест
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Единый аккуратный футер */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6 text-sm text-slate-500">
        <span>
          <strong className="font-display font-bold text-slate-900">
            TANDA
          </strong>{" "}
          · Профориентация Комтехно
        </span>
        <Link
          to="/admin"
          className="font-medium text-slate-500 transition-colors hover:text-brand-600"
        >
          Вход для сотрудников
        </Link>
      </footer>
    </div>
  );
};
