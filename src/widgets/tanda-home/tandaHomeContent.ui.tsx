import { useRef } from "react";
import { Link } from "react-router-dom";
import { useTandaConfigStore } from "~entities/tanda-config";

/** Шаг: сначала картинка одной высоты у всех, потом номер и текст */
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
  <li className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
    <div
      aria-hidden="true"
      className="flex h-48 flex-col justify-center bg-brand-50 p-5"
    >
      {children}
    </div>
    <div className="flex gap-3 p-5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
        {number}
      </span>
      <div>
        <p className="font-semibold text-gray-900">{title}</p>
        <p className="mt-1 text-sm text-gray-600">{text}</p>
      </div>
    </div>
  </li>
);

export const HomeContent: React.FC = () => {
  const questions = useTandaConfigStore((s) => s.questions);
  const faculties = useTandaConfigStore((s) => s.faculties);
  const skills = useTandaConfigStore((s) => s.skills);
  const directionsRef = useRef<HTMLElement>(null);

  const enabled = questions.filter((q) => q.enabled);
  const sample = enabled[0];
  const active = faculties.filter((f) => f.enabled);
  const minutes = Math.max(2, Math.ceil(enabled.length * 0.16));
  const hasSavedResult = Boolean(localStorage.getItem("quizResults"));

  const facts = [
    [String(enabled.length), "вопросов о жизни"],
    [`~${minutes}`, "минуты на тест"],
    [String(active.length), "направлений"],
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-20 px-5 pb-10">
      <section className="grid items-center gap-8 rounded-3xl bg-ink px-6 py-10 sm:px-10 md:grid-cols-2 lg:py-14">
        <div>
          <h1 className="font-display font-black leading-none text-white">
            <span className="block text-7xl tracking-wide text-sun-400 sm:text-8xl">
              TANDA
            </span>
            <span className="mt-3 block text-3xl sm:text-4xl">
              своё будущее
            </span>
          </h1>
          <p className="mt-6 text-lg text-brand-100">
            «Танда» по-кыргызски значит <b className="text-sun-400">«выбери»</b>.
            Ответьте на вопросы о себе, и мы покажем,{" "}
            <b className="text-white">какое направление вам ближе</b> и почему.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/test"
              className="rounded-lg bg-sun-400 px-8 py-3.5 font-semibold text-ink hover:brightness-105"
            >
              Начать тест
            </Link>
            <button
              type="button"
              onClick={() =>
                directionsRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              className="cursor-pointer rounded-lg bg-white/10 px-6 py-3.5 font-semibold text-white hover:bg-white/20"
            >
              Все направления
            </button>
          </div>
          {hasSavedResult && (
            <Link
              to="/result"
              className="mt-4 inline-block text-sm text-brand-200 underline"
            >
              Посмотреть мой результат
            </Link>
          )}
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {facts.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-sm text-brand-200">{label}</dt>
                <dd className="text-2xl font-bold text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <img
          src="/tanda/HeaderImg.svg"
          alt="Двое разбираются с задачей за ноутбуком"
          width={516}
          height={370}
          className="h-auto w-full max-w-lg justify-self-center rounded-3xl bg-white p-4"
        />
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold text-gray-900">
          Как это <span className="mark">работает</span>
        </h2>
        <ol className="grid gap-5 md:grid-cols-3">
          <Step
            number={1}
            title="Выбираете ответ"
            text="Обычные ситуации, без формул и экзаменов."
          >
            {sample && (
              <div className="space-y-1.5 text-xs">
                <p className="line-clamp-2 font-semibold text-gray-800">
                  {sample.text}
                </p>
                {sample.options.slice(0, 3).map((o, i) => (
                  <p
                    key={o.id}
                    className={`truncate rounded-md border bg-white px-2 py-1.5 ${
                      i === 1
                        ? "border-brand-600 font-medium text-gray-900"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    {o.value}. {o.text}
                  </p>
                ))}
              </div>
            )}
          </Step>
          <Step
            number={2}
            title="Видите сильные стороны"
            text="Какие навыки у вас выражены сильнее (на картинке пример)."
          >
            <div className="space-y-2.5">
              {skills.slice(0, 4).map((skill, i) => (
                <div key={skill.id}>
                  <p className="mb-0.5 text-xs text-gray-700">{skill.name}</p>
                  <div className="h-2 rounded-full bg-white">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${[90, 70, 50, 35][i]}%`,
                        backgroundColor: skill.color,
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
            text="С профессиями и тем, чему там учат."
          >
            <div className="grid grid-cols-2 gap-2">
              {active.slice(0, 4).map((f) => (
                <img
                  key={f.id}
                  src={f.image}
                  alt=""
                  className="h-[72px] w-full rounded-lg border border-white object-cover"
                />
              ))}
            </div>
          </Step>
        </ol>
      </section>

      <section ref={directionsRef} className="scroll-mt-4">
        <h2 className="mb-1 text-2xl font-bold text-gray-900">
          Куда можно <span className="mark">поступить</span>
        </h2>
        <p className="mb-6 text-gray-600">
          Нажмите на направление, чтобы узнать о нём больше.
        </p>
        <ul className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {active.map((f) => (
            <li
              key={f.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white hover:border-brand-600"
            >
              <details className="group">
                <summary className="cursor-pointer list-none">
                  <img
                    src={f.image}
                    alt=""
                    width={240}
                    height={150}
                    loading="lazy"
                    className="aspect-[8/5] w-full object-cover"
                  />
                  <span className="block p-4">
                    <span className="block font-semibold leading-snug text-gray-900">
                      {f.name}
                    </span>
                    <span className="mt-2 block text-sm text-gray-500">
                      {f.professions.join(", ")}
                    </span>
                    <span className="mt-3 block text-sm font-medium text-brand-600 group-open:hidden">
                      Подробнее
                    </span>
                    <span className="mt-3 hidden text-sm font-medium text-brand-600 group-open:block">
                      Свернуть
                    </span>
                  </span>
                </summary>
                <div className="space-y-2 px-4 pb-4 text-sm text-gray-700">
                  <p>{f.description}</p>
                  <p className="text-gray-500">{f.duration}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col items-center gap-5 rounded-3xl bg-brand-600 px-6 py-12 text-center">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          <span className="text-sun-400">Выбор</span> за вами
        </h2>
        <Link
          to="/test"
          className="rounded-lg bg-white px-8 py-3.5 font-semibold text-brand-600 hover:bg-gray-100"
        >
          Начать тест
        </Link>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-5 text-sm text-gray-500">
        <span><b className="text-gray-900">TANDA</b>: выбери своё направление вместе с Комтехно</span>
        <Link to="/admin" className="hover:text-gray-900">
          Для сотрудников
        </Link>
      </footer>
    </div>
  );
};
