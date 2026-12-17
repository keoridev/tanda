import React, { useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronRight, Compass, RotateCcw } from "lucide-react";
import {
  calculateFacultyMatches,
  normalizeSkillScoresMap,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { ScrollTop } from "~shared/lib/react-router/scroll-top";
import { DirectionDetails } from "./ui/DirectionDetails";
import { SkillRadar } from "./ui/charts";
import { PullChart } from "./ui/DirectionBoard";

const readSavedResults = (): Record<string, number> | null => {
  try {
    return JSON.parse(localStorage.getItem("quizResults") || "null");
  } catch (error) {
    console.error("Ошибка загрузки результатов:", error);
    return null;
  }
};

export const TandaResult: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const faculties = useTandaConfigStore((s) => s.faculties);
  const skills = useTandaConfigStore((s) => s.skills);
  const questions = useTandaConfigStore((s) => s.questions);

  const [selected, setSelected] = useState<string | null>(null);
  const [skillView, setSkillView] = useState<"radar" | "lines">("radar");
  const detailsRef = useRef<HTMLElement>(null);

  const results: Record<string, number> | null = useMemo(() => {
    const fromState = location.state?.quizResults;
    if (fromState) {
      localStorage.setItem("quizResults", JSON.stringify(fromState));
      return fromState;
    }
    return readSavedResults();
  }, [location.state]);

  const skillRows = useMemo(() => {
    const { byName } = normalizeSkillScoresMap(skills, results);
    const total = Object.values(byName).reduce(
      (sum, v) => sum + Math.max(0, v),
      0,
    );
    if (total === 0) return [];
    return skills
      .map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        percent: Math.round((Math.max(0, byName[s.name]) / total) * 100),
      }))
      .sort((a, b) => b.percent - a.percent);
  }, [skills, results]);

  const matches = useMemo(
    () =>
      skillRows.length
        ? calculateFacultyMatches(faculties, skills, questions, results)
        : [],
    [faculties, skills, questions, results, skillRows],
  );

  const handleRetake = () => {
    localStorage.removeItem("quizResults");
    localStorage.removeItem("quizResultsById");
    localStorage.removeItem("quizResultsByName");
    navigate("/test");
  };

  if (!matches.length) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <Compass className="mx-auto mb-4 h-10 w-10 text-brand-600" />
          <h1 className="font-display text-2xl font-bold text-gray-900">
            Результатов пока нет
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Пройдите тест, чтобы увидеть свои навыки и подходящее направление.
          </p>
          <Link
            to="/test"
            className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white hover:bg-brand-700 sm:w-auto"
          >
            Пройти тест
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const best = matches[0];
  const current = matches.find((m) => m.faculty.id === selected) ?? best;
  const maxPercent = Math.max(1, ...skillRows.map((s) => s.percent));
  const ring = 2 * Math.PI * 52;
  const matched = [...best.contributions]
    .filter((c) => c.userSkillPercent >= 50)
    .sort((a, b) => b.weightSharePercent - a.weightSharePercent)
    .slice(0, 3);
  const whyList = matched.length
    ? matched
    : [...best.contributions]
        .sort((a, b) => b.weightSharePercent - a.weightSharePercent)
        .slice(0, 2);
  const alternatives = matches.slice(1, 3);

  const openDirection = (id: string) => {
    setSelected(id);
    requestAnimationFrame(() =>
      detailsRef.current?.scrollIntoView({ behavior: "smooth" }),
    );
  };

  const nav = [
    ["#top", "Результат"],
    ["#skills", "Навыки"],
    ["#chart", "Все направления"],
    ["#details", "Подробнее"],
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 pb-16 pt-2 sm:space-y-6 sm:px-6">
      <ScrollTop />

      {/* Панель быстрой навигации с явными кнопками */}
      <nav
        aria-label="Разделы результата"
        className="sticky top-[65px] z-20 -mx-4 flex items-center gap-2 overflow-x-auto border-b border-gray-200 bg-surface/95 px-4 py-2.5 backdrop-blur sm:top-[73px] sm:-mx-6 sm:px-6"
      >
        {nav.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="inline-flex h-9 shrink-0 items-center rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-700 shadow-2xs transition-colors hover:border-brand-600 hover:text-brand-700"
          >
            {label}
          </a>
        ))}
        <button
          type="button"
          onClick={handleRetake}
          className="ml-auto inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-700 shadow-2xs transition-colors hover:border-gray-400 hover:text-gray-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Заново
        </button>
      </nav>

      {/* БЛОК 1: Главный результат (отдельная чистая светлая карточка) */}
      <section
        id="top"
        className="scroll-mt-32 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="grid gap-6 md:grid-cols-[1fr_200px] md:items-center">
          <div>
            <span className="inline-block rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
              Вам больше всего подходит
            </span>

            <h1 className="mt-3 font-display text-2xl font-bold leading-tight text-gray-900 sm:text-4xl">
              {best.faculty.name}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-gray-600 sm:text-base">
              {best.faculty.description}
            </p>

            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Почему именно это направление
              </p>
              <ul className="space-y-2">
                {whyList.map((c) => (
                  <li
                    key={c.skillId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm"
                  >
                    <span className="text-gray-700">
                      Нужно: <strong className="text-gray-900">{c.skillName}</strong>
                    </span>
                    <span className="whitespace-nowrap rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-brand-700 ring-1 ring-gray-200">
                      у вас {c.userSkillPercent}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => openDirection(best.faculty.id)}
              className="mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 active:scale-[0.985] sm:w-auto"
            >
              Что я получу
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Круг совпадения на светлом фоне */}
          <div className="relative order-first mx-auto h-36 w-36 shrink-0 md:order-none md:h-44 md:w-44">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#e5e7eb" strokeWidth="11" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#15803d"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={`${(ring * best.matchPercent) / 100} ${ring}`}
              />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-bold text-gray-900 md:text-4xl">
                {best.matchPercent}%
              </span>
              <span className="text-xs font-medium text-gray-500">совпадение</span>
            </span>
          </div>
        </div>
      </section>

      {/* БЛОК 2: Запасные варианты (отдельный чётко выделенный блок с кнопками) */}
      {alternatives.length > 0 && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-gray-900 sm:text-xl">
              Запасные варианты
            </h2>
            <p className="mt-0.5 text-sm text-gray-500">
              Нажмите на направление, чтобы посмотреть программу и зарплаты
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {alternatives.map((m) => (
              <button
                key={m.faculty.id}
                type="button"
                onClick={() => openDirection(m.faculty.id)}
                className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-gray-200 bg-gray-50/70 p-4 text-left transition-all hover:border-brand-600 hover:bg-white active:scale-[0.985]"
              >
                <div className="min-w-0">
                  <span className="block font-semibold leading-snug text-gray-900">
                    {m.faculty.name}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                    Смотреть подробнее
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
                <span className="shrink-0 rounded-lg bg-white px-3 py-1.5 font-mono text-lg font-bold text-gray-900 ring-1 ring-gray-200">
                  {m.matchPercent}%
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* БЛОК 3: Ваши навыки (отдельная карточка с чёткими внутренними блоками) */}
      <section
        id="skills"
        className="scroll-mt-32 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-gray-900 sm:text-2xl">
              Ваши навыки
            </h2>
            <p className="text-sm text-gray-500">
              Ваш профиль по итогам теста, в процентах
            </p>
          </div>
          <div
            className="inline-flex rounded-xl border border-gray-200 bg-gray-100 p-1"
            role="group"
            aria-label="Вид навыков"
          >
            {(["radar", "lines"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={skillView === v}
                onClick={() => setSkillView(v)}
                className={`h-9 cursor-pointer rounded-lg px-4 text-sm font-semibold transition-colors ${
                  skillView === v
                    ? "bg-brand-600 text-white shadow-2xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {v === "radar" ? "Радар" : "Линии"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
            {skillView === "radar" ? (
              <SkillRadar
                data={skillRows.map((s) => ({
                  name: s.name,
                  percent: Math.round((s.percent / maxPercent) * 100),
                }))}
              />
            ) : (
              <ul className="space-y-3 py-2">
                {skillRows.map((skill, idx) => (
                  <li key={skill.id}>
                    <div className="mb-1 flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900">
                        {skill.name}
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-gray-900">
                        {skill.percent}%
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className={`h-full rounded-full ${idx < 3 ? "bg-brand-600" : "bg-gray-400"}`}
                        style={{
                          width: `${Math.round((skill.percent / maxPercent) * 100)}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Ваши главные навыки
            </p>
            <ul className="space-y-3">
              {skillRows.slice(0, 3).map((skill) => (
                <li
                  key={skill.id}
                  className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <b className="text-gray-900">{skill.name}</b>
                    <b className="rounded-md bg-white px-2.5 py-0.5 font-mono text-sm font-bold text-brand-700 ring-1 ring-gray-200">
                      {skill.percent}%
                    </b>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
                    {skill.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* БЛОК 4: Все направления */}
      <PullChart
        matches={matches}
        selectedId={current.faculty.id}
        onSelect={openDirection}
      />

      {/* БЛОК 5: Подробно о выбранном направлении */}
      <section id="details" ref={detailsRef} className="scroll-mt-32 space-y-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                Подробнее о направлении
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-gray-900 sm:text-2xl">
                {current.faculty.name}
              </h2>
            </div>
            <span className="rounded-xl bg-brand-50 px-4 py-2 font-mono text-xl font-bold text-brand-700 ring-1 ring-brand-200">
              {current.matchPercent}%
            </span>
          </div>

          <p className="mt-4 mb-2 text-xs font-medium text-gray-500">
            Выберите другое направление для сравнения:
          </p>
          <div className="-mx-5 flex flex-nowrap gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {matches.map((m) => {
              const on = m.faculty.id === current.faculty.id;
              return (
                <button
                  key={m.faculty.id}
                  type="button"
                  onClick={() => setSelected(m.faculty.id)}
                  aria-pressed={on}
                  className={`flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border-2 px-3.5 text-sm font-semibold transition-colors active:scale-95 ${
                    on
                      ? "border-brand-600 bg-brand-600 text-white shadow-2xs"
                      : "border-gray-200 bg-gray-50 text-gray-700 hover:border-brand-600 hover:bg-white"
                  }`}
                >
                  <span className="whitespace-nowrap">{m.faculty.name}</span>
                  <span className="font-mono text-xs">{m.matchPercent}%</span>
                </button>
              );
            })}
          </div>
        </div>

        <DirectionDetails key={current.faculty.id} match={current} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <button
          type="button"
          onClick={handleRetake}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <RotateCcw className="h-4 w-4" />
          Пройти тест заново
        </button>
        <Link
          to="/"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
          На главную
        </Link>
      </div>
    </div>
  );
};
