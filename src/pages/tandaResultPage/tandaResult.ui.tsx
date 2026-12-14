import React, { useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  calculateFacultyMatches,
  normalizeSkillScoresMap,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { ScrollTop } from "~shared/lib/react-router/scroll-top";
import { DirectionDetails } from "./ui/DirectionDetails";
import { SkillRadar } from "./ui/charts";
import { DirectionCards, PullChart } from "./ui/DirectionBoard";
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
      <div className="max-w-2xl mx-auto px-5 py-20 text-center">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Результатов пока нет
        </h1>
        <p className="text-gray-500 mb-6">
          Пройдите тест, чтобы увидеть свои навыки и подходящие факультеты.
        </p>
        <Link
          to="/test"
          className="inline-block px-6 py-3 rounded-xl bg-brand-600 text-white font-medium"
        >
          Пройти тест
        </Link>
      </div>
    );
  }

  const current = matches.find((m) => m.faculty.id === selected) ?? matches[0];
  const best = matches[0];
  const strongest = skillRows.slice(0, 3);
  const maxPercent = Math.max(1, ...skillRows.map((s) => s.percent));
  const ring = 2 * Math.PI * 52;

  const open = (id: string) => {
    setSelected(id);
    requestAnimationFrame(() =>
      detailsRef.current?.scrollIntoView({ behavior: "smooth" }),
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 pb-16">
      <ScrollTop />

      <header className="grid items-center gap-8 rounded-3xl bg-ink p-6 text-white sm:p-10 md:grid-cols-[1fr_340px]">
        <div>
          <p className="text-lg text-brand-200">Вам <b className="text-sun-400">больше всего</b> подходит</p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-5xl">
            {best.faculty.name}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#14463f" strokeWidth="12" />
                <circle
                  cx="60" cy="60" r="52" fill="none" stroke="#f5b544" strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${(ring * best.matchPercent) / 100} ${ring}`}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-display text-3xl font-bold">
                {best.matchPercent}%
              </span>
            </div>
            <div className="min-w-48 flex-1">
              <p className="text-brand-200">Ваши сильные стороны</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {strongest.map((s) => (
                  <li key={s.id} className="rounded-full bg-white/10 px-3 py-1.5 text-sm">
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-6 text-brand-100">
            Кем можно стать: {best.faculty.professions.join(", ")}.
          </p>
          <button
            type="button"
            onClick={() => open(best.faculty.id)}
            className="mt-6 cursor-pointer rounded-xl bg-sun-400 px-6 py-3 font-semibold text-ink hover:brightness-105"
          >
            Узнать о направлении
          </button>
        </div>
        <div
          className="rounded-3xl p-4"
          style={{ backgroundColor: getDirectionMeta(best.faculty.id).color }}
        >
          <img
            src={best.faculty.image}
            alt=""
            className="aspect-square w-full rounded-2xl bg-white object-contain p-4"
          />
        </div>
      </header>

      <PullChart matches={matches} onSelect={open} />

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6">
          <h2 className="font-display text-xl font-bold text-gray-900">Ваш профиль <span className="mark">навыков</span></h2>
          <SkillRadar
            data={skillRows.map((s) => ({
              name: s.name,
              percent: Math.round((s.percent / maxPercent) * 100),
            }))}
          />
        </div>
        <div className="rounded-3xl bg-white p-6">
          <h2 className="mb-4 font-display text-xl font-bold text-gray-900"><span className="mark">Что это значит</span></h2>
          <ul className="space-y-4">
            {strongest.map((skill) => (
              <li key={skill.id} className="rounded-2xl bg-surface p-4">
                <p className="font-semibold text-gray-900">{skill.name}</p>
                <p className="mt-1 text-sm text-gray-600">{skill.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2 className="mb-5 font-display text-3xl font-bold text-gray-900"><span className="mark">Направления</span></h2>
        <DirectionCards matches={matches} selectedId={current.faculty.id} onSelect={open} />
      </section>

      <section ref={detailsRef} className="scroll-mt-4">
        <h2
          className="mb-5 rounded-3xl px-6 py-5 font-display text-2xl font-bold text-white sm:text-3xl"
          style={{ backgroundColor: getDirectionMeta(current.faculty.id).color }}
        >
          {current.faculty.name}
        </h2>
        <DirectionDetails key={current.faculty.id} match={current} />
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleRetake}
          className="cursor-pointer rounded-xl bg-white px-5 py-3 text-sm font-semibold text-gray-800 hover:text-brand-600"
        >
          Пройти тест заново
        </button>
        <Link to="/" className="rounded-xl px-5 py-3 text-sm text-gray-600 hover:text-gray-900">
          На главную
        </Link>
      </div>
    </div>
  );
};
