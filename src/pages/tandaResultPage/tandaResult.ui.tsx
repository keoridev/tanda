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
        <div className="rounded-xl border border-slate-300 bg-white p-8">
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
    <div className="mx-auto max-w-5xl space-y-10 px-4 pb-16 pt-2 sm:space-y-14 sm:px-6">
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
            className="inline-flex h-9 shrink-0 items-center rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-gray-700 shadow-2xs transition-colors hover:border-brand-600 hover:text-brand-700"
          >
            {label}
          </a>
        ))}
        <button
          type="button"
          onClick={handleRetake}
          className="ml-auto inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-gray-700 shadow-2xs transition-colors hover:border-gray-400 hover:text-gray-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Заново
        </button>
      </nav>

      {/* Главный результат: единственный тёмный блок страницы */}
      <section
        id="top"
        className="scroll-mt-32 rounded-2xl bg-ink px-5 py-8 text-white sm:px-10 sm:py-12"
      >
        <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-brand-200">Вам больше всего подходит</p>
            <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold leading-tight sm:text-5xl">
              {best.faculty.name}
            </h1>
            <p className="mt-4 max-w-xl leading-relaxed text-brand-100">
              {best.faculty.description}
            </p>

            <p className="mt-7 font-display font-semibold">Почему это направление</p>
            <ul className="mt-3 max-w-xl divide-y divide-white/15 border-y border-white/15">
              {whyList.map((c) => (
                <li
                  key={c.skillId}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <span className="text-brand-100">
                    Нужно: <strong className="text-white">{c.skillName}</strong>
                  </span>
                  <span className="whitespace-nowrap font-display font-semibold tabular-nums text-sun-400">
                    у вас {c.userSkillPercent}%
                  </span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => openDirection(best.faculty.id)}
              className="mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-sun-400 px-6 text-base font-bold text-ink transition-colors hover:bg-[#e6b520] sm:w-auto"
            >
              Что я получу
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="md:text-right">
            <p
              aria-label={`Совпадение ${best.matchPercent}%`}
              className="font-display text-7xl font-extrabold leading-none tabular-nums text-sun-400 sm:text-8xl"
            >
              {best.matchPercent}
              <span className="text-4xl sm:text-5xl">%</span>
            </p>
            <p className="mt-1 text-brand-100">совпадение с вашими ответами</p>
          </div>
        </div>
      </section>

      {/* БЛОК 2: Запасные варианты (отдельный чётко выделенный блок с кнопками) */}
      {alternatives.length > 0 && (
        <section className="border-t border-slate-300 pt-8">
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
                className="group flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white p-4 text-left transition-colors hover:border-brand-600"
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
                <span className="shrink-0 font-display text-2xl font-bold tabular-nums text-slate-900">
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
        className="scroll-mt-32 border-t border-slate-300 pt-8"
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
          <div>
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
            <p className="mb-3 font-display font-semibold text-slate-900">
              Ваши главные навыки
            </p>
            <ul className="space-y-3">
              {skillRows.slice(0, 3).map((skill) => (
                <li
                  key={skill.id}
                  className="border-l-2 border-brand-600 pl-4"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <b className="text-gray-900">{skill.name}</b>
                    <b className="font-display text-sm font-bold tabular-nums text-brand-700">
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
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-gray-900 sm:text-2xl">
                {current.faculty.name}
              </h2>
            </div>
            <span className="font-display text-3xl font-bold tabular-nums text-brand-700">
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
                  className={`flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition-colors ${
                    on
                      ? "border-brand-600 bg-brand-600 text-white shadow-2xs"
                      : "border-slate-300 bg-white text-slate-700 hover:border-brand-600"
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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-300 pt-6">
        <button
          type="button"
          onClick={handleRetake}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <RotateCcw className="h-4 w-4" />
          Пройти тест заново
        </button>
        <Link
          to="/"
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
          На главную
        </Link>
      </div>
    </div>
  );
};
