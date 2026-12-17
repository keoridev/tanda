import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Compass,
  GraduationCap,
  Layers,
  RotateCcw,
} from "lucide-react";
import {
  calculateFacultyMatches,
  normalizeSkillScoresMap,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { ScrollTop } from "~shared/lib/react-router/scroll-top";
import { DirectionDetails } from "./ui/DirectionDetails";
import { SkillRadar } from "./ui/charts";
import { PullChart } from "./ui/DirectionBoard";

type ResultTab = "direction" | "all" | "skills";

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

  const [activeTab, setActiveTab] = useState<ResultTab>("direction");
  const [selected, setSelected] = useState<string | null>(null);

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
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-2xs">
          <Compass className="mx-auto mb-4 h-10 w-10 text-brand-600" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Результатов пока нет
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Пройдите тест, чтобы увидеть свой профиль навыков и подходящее
            направление.
          </p>
          <Link
            to="/test"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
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

  const openDirection = (id: string) => {
    setSelected(id);
    setActiveTab("direction");
  };

  const tabs: { id: ResultTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "direction",
      label: "О направлении",
      icon: <GraduationCap className="h-4 w-4" />,
    },
    {
      id: "all",
      label: `Все направления (${matches.length})`,
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      id: "skills",
      label: "Мои навыки",
      icon: <Layers className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-16 sm:px-6">
      <ScrollTop />

      {/* 1. Компактная карточка главного результата */}
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-3xl bg-slate-900 p-6 text-white shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-500/20 px-3 py-1 text-xs font-semibold text-brand-200">
                Ваш лучший результат
              </span>
              <span className="rounded-full bg-amber-400/20 px-3 py-1 font-mono text-xs font-bold text-amber-300">
                {best.matchPercent}% совпадение
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold leading-tight text-balance sm:text-4xl">
              {best.faculty.name}
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">
              {best.faculty.reason}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {skillRows.slice(0, 3).map((s) => (
                <span
                  key={s.id}
                  className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-100"
                >
                  {s.name}{" "}
                  <span className="ml-1 font-mono text-brand-200">
                    {s.percent}%
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5 md:flex-col">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100"
            >
              <RotateCcw className="h-4 w-4" />
              Пройти заново
            </button>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              На главную
            </Link>
          </div>
        </div>
      </motion.header>

      {/* 2. Понятная навигация по 3 вкладкам */}
      <nav
        aria-label="Разделы результата"
        className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xs"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                isActive
                  ? "bg-brand-600 text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* 3. Контент выбранной вкладки (один экран за раз — без перегруза) */}
      {activeTab === "direction" && (
        <div className="space-y-4">
          {/* Быстрый переключатель направлений */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {matches.map((m, idx) => {
              const isCurrent = m.faculty.id === current.faculty.id;
              return (
                <button
                  key={m.faculty.id}
                  type="button"
                  onClick={() => setSelected(m.faculty.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    isCurrent
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-70">
                    #{idx + 1}
                  </span>
                  <span className="max-w-[200px] truncate">
                    {m.faculty.name}
                  </span>
                  <span className="font-mono font-bold">
                    {m.matchPercent}%
                  </span>
                </button>
              );
            })}
          </div>

          <DirectionDetails key={current.faculty.id} match={current} />
        </div>
      )}

      {activeTab === "all" && (
        <PullChart
          matches={matches}
          selectedId={current.faculty.id}
          onSelect={openDirection}
        />
      )}

      {activeTab === "skills" && (
        <section className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Радар навыков
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Баланс ваших сильных сторон по итогам теста
            </p>
            <SkillRadar
              data={skillRows.map((s) => ({
                name: s.name,
                percent: Math.round((s.percent / maxPercent) * 100),
              }))}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="mb-4 font-display text-lg font-bold text-slate-900">
              Расшифровка навыков
            </h2>
            <ul className="space-y-4">
              {skillRows.map((skill, idx) => (
                <li key={skill.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-900">
                      <span className="mr-2 font-mono text-xs text-slate-400">
                        0{idx + 1}
                      </span>
                      {skill.name}
                    </span>
                    <span className="font-mono text-sm font-bold text-brand-700">
                      {skill.percent}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        idx < 3 ? "bg-brand-600" : "bg-slate-400"
                      }`}
                      style={{
                        width: `${Math.round((skill.percent / maxPercent) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-slate-500">
                    {skill.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
};
