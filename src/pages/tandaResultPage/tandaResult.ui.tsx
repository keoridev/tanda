import React, { useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Compass, RotateCcw } from "lucide-react";
import {
  calculateFacultyMatches,
  normalizeSkillScoresMap,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { ScrollTop } from "~shared/lib/react-router/scroll-top";
import { DirectionDetails } from "./ui/DirectionDetails";
import { SkillRadar } from "./ui/charts";
import { PullChart } from "./ui/DirectionBoard";
import { getDirectionMeta } from "./directionInfo";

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
  const ring = 2 * Math.PI * 52;

  const openDirection = (id: string) => {
    setSelected(id);
    requestAnimationFrame(() =>
      detailsRef.current?.scrollIntoView({ behavior: "smooth" }),
    );
  };

  const nav = [
    ["#top", "Итог"],
    ["#chart", "Направления"],
    ["#skills", "Навыки"],
    ["#details", "Что вы получите"],
  ];

  return (
    <div id="top" className="mx-auto max-w-6xl space-y-6 px-4 pb-16 sm:px-6">
      <ScrollTop />

      <nav
        aria-label="Разделы результата"
        className="sticky top-0 z-20 -mx-4 flex gap-1 overflow-x-auto border-b border-slate-200 bg-surface/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6"
      >
        {nav.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-white hover:text-slate-900"
          >
            {label}
          </a>
        ))}
        <button
          type="button"
          onClick={handleRetake}
          className="ml-auto flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:text-slate-900"
        >
          <RotateCcw className="h-4 w-4" />
          Пройти заново
        </button>
      </nav>

      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid items-center gap-8 rounded-3xl bg-slate-900 p-6 text-white sm:p-10 md:grid-cols-[1fr_300px]"
      >
        <div>
          <p className="text-lg text-slate-300">Вам больше всего подходит</p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-balance sm:text-5xl">
            {best.faculty.name}
          </h1>
          <div className="mt-7 flex flex-wrap items-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#1e293b" strokeWidth="12" />
                <circle
                  cx="60" cy="60" r="52" fill="none" stroke="#f59e0b" strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${(ring * best.matchPercent) / 100} ${ring}`}
                />
              </svg>
              <span className="absolute inset-0 flex flex-col items-center justify-center font-display">
                <span className="text-3xl font-bold">{best.matchPercent}%</span>
                <span className="text-xs text-slate-400">совпадение</span>
              </span>
            </div>
            <div className="min-w-48 flex-1">
              <p className="mb-2 text-sm text-slate-400">Ваши сильные стороны</p>
              <ul className="space-y-2">
                {skillRows.slice(0, 3).map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-4 rounded-xl bg-white/10 px-3 py-2 text-sm">
                    <span>{s.name}</span>
                    <b className="font-display tabular-nums">{s.percent}%</b>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openDirection(best.faculty.id)}
            className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 font-semibold text-slate-900 hover:bg-amber-400"
          >
            Что я получу
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div
          className="rounded-3xl p-3"
          style={{ backgroundColor: getDirectionMeta(best.faculty.id).color }}
        >
          <img
            src={best.faculty.image}
            alt=""
            className="aspect-square w-full rounded-2xl bg-white object-contain p-4"
          />
        </div>
      </motion.header>

      <PullChart
        matches={matches}
        selectedId={current.faculty.id}
        onSelect={openDirection}
      />

      <section id="skills" className="grid scroll-mt-20 gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Ваши навыки
          </h2>
          <p className="text-sm text-slate-600">
            Чем дальше точка от центра, тем сильнее навык.
          </p>
          <SkillRadar
            data={skillRows.map((s) => ({
              name: s.name,
              percent: Math.round((s.percent / maxPercent) * 100),
            }))}
          />
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h2 className="mb-4 font-display text-2xl font-bold text-slate-900">
            Что это значит
          </h2>
          <ul className="space-y-4">
            {skillRows.map((skill, idx) => (
              <li key={skill.id}>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-slate-900">{skill.name}</span>
                  <span className="font-display text-lg font-bold tabular-nums text-slate-900">
                    {skill.percent}%
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${idx < 3 ? "bg-brand-600" : "bg-slate-300"}`}
                    style={{ width: `${Math.round((skill.percent / maxPercent) * 100)}%` }}
                  />
                </div>
                {idx < 3 && (
                  <p className="mt-1 text-sm text-slate-600">{skill.description}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="details" ref={detailsRef} className="scroll-mt-20">
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl px-6 py-5 text-white"
          style={{ backgroundColor: getDirectionMeta(current.faculty.id).color }}
        >
          <div>
            <p className="text-sm text-white/80">Что вы получите</p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              {current.faculty.name}
            </h2>
          </div>
          <span className="rounded-2xl bg-white px-4 py-2 font-display text-2xl font-bold text-slate-900">
            {current.matchPercent}%
          </span>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {matches.map((m) => {
            const on = m.faculty.id === current.faculty.id;
            return (
              <button
                key={m.faculty.id}
                type="button"
                onClick={() => setSelected(m.faculty.id)}
                aria-pressed={on}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium ${
                  on
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                <span className="max-w-[200px] truncate" title={m.faculty.name}>
                  {m.faculty.name}
                </span>
                <b className="font-display">{m.matchPercent}%</b>
              </button>
            );
          })}
        </div>

        <DirectionDetails key={current.faculty.id} match={current} />
      </section>

      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl px-2 py-3 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        На главную
      </Link>
    </div>
  );
};
