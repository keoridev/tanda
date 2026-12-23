import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { CountUp, EASE, Meter } from "~shared/ui/motion";
import {
  calculateFacultyMatches,
  calculateSkillLevels,
  readResultOrg,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { ScrollTop } from "~shared/lib/react-router/scroll-top";
import { BACK_KEY, DirectionDetails } from "./ui/DirectionDetails";
import { SkillRadar } from "./ui/charts";
import { PullChart } from "./ui/DirectionBoard";

/** Ширина содержимого внутри полос на весь экран */
const WRAP = "mx-auto w-full max-w-6xl px-4 sm:px-6";

const SECTIONS = [
  { id: "skills", label: "Навыки" },
  { id: "top", label: "Почему" },
  { id: "chart", label: "Все", rest: " направления" },
  { id: "details", label: "Подробнее" },
];

/** Раздел, который сейчас под меню */
const useActiveSection = () => {
  const [active, setActive] = useState(SECTIONS[0].id);
  useEffect(() => {
    const update = () => {
      const atEnd =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      const passed = SECTIONS.filter(({ id }) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top <= 180;
      });
      const list = atEnd ? SECTIONS : passed;
      setActive(list[list.length - 1]?.id ?? SECTIONS[0].id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return active;
};

/** Разница в процентах, при которой направления подходят почти одинаково */
const CLOSE_GAP = 2;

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

  const org = useTandaConfigStore((s) => s.org);
  const setOrg = useTandaConfigStore((s) => s.setOrg);

  // тест могли пройти для другой системы: считаем по той, для которой он пройден
  const [resultOrg] = useState(readResultOrg);
  const wrongOrg = Boolean(resultOrg && resultOrg !== org);
  useEffect(() => {
    if (resultOrg && wrongOrg) setOrg(resultOrg);
  }, [resultOrg, wrongOrg, setOrg]);

  // выбранное направление в адресе: не теряется после «Назад» и обновления страницы
  const [params, setParams] = useSearchParams();
  const selected = params.get("d");
  const setSelected = (id: string) => setParams({ d: id }, { replace: true });
  const activeSection = useActiveSection();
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
    const levels = calculateSkillLevels(skills, questions, results);
    if (!Object.values(levels).some((v) => v > 0)) return [];
    return skills
      .map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        percent: Math.round(levels[s.id] * 100),
      }))
      .sort((a, b) => b.percent - a.percent);
  }, [skills, questions, results]);

  const matches = useMemo(
    () =>
      skillRows.length
        ? calculateFacultyMatches(faculties, skills, questions, results)
        : [],
    [faculties, skills, questions, results, skillRows],
  );

  // вернулись со страницы преподавателя: туда же, откуда ушли
  useEffect(() => {
    if (!sessionStorage.getItem(BACK_KEY)) return;
    sessionStorage.removeItem(BACK_KEY);
    detailsRef.current?.scrollIntoView();
  }, []);

  // старый результат остаётся, пока новый тест не пройден до конца
  const handleRetake = () => navigate("/test", { viewTransition: true });

  if (wrongOrg) return null;

  if (!matches.length) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="py-8">
          <h1 className="font-display text-2xl font-bold text-gray-900">
            Результатов пока нет
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Пройдите тест, чтобы увидеть свои навыки и подходящее направление.
          </p>
          <Link
            to="/test"
            className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 text-sm font-semibold text-white hover:bg-brand-700 sm:w-auto"
          >
            Пройти тест
          </Link>
        </div>
      </div>
    );
  }

  const best = matches[0];
  const current = matches.find((m) => m.faculty.id === selected) ?? best;
  const matched = [...best.contributions]
    .filter((c) => c.userSkillPercent >= 50)
    .sort((a, b) => b.weightSharePercent - a.weightSharePercent)
    .slice(0, 3);
  const whyList = matched.length
    ? matched
    : [...best.contributions]
        .sort((a, b) => b.weightSharePercent - a.weightSharePercent)
        .slice(0, 2);

  const openDirection = (id: string) => {
    setSelected(id);
    requestAnimationFrame(() =>
      detailsRef.current?.scrollIntoView({ behavior: "smooth" }),
    );
  };

  const close = matches
    .slice(1, 3)
    .filter((m) => best.matchPercent - m.matchPercent <= CLOSE_GAP);

  return (
    <div className="pb-16">
      <ScrollTop />

      <nav aria-label="Разделы результата" className="sticky top-16 z-20 bg-surface sm:top-[72px]">
        <div className={`${WRAP} flex items-center justify-between gap-4 sm:justify-start sm:gap-8`}>
          {SECTIONS.map(({ id, label, rest }) => {
            const on = id === activeSection;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={on ? "true" : undefined}
                className={`relative whitespace-pre py-3 font-medium transition-colors ${
                  on ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
                {rest && <span className="hidden sm:inline">{rest}</span>}
                {on && (
                  <motion.span
                    layoutId="result-section"
                    transition={{ duration: 0.35, ease: EASE }}
                    className="absolute inset-x-0 bottom-1.5 h-1 bg-sun-400"
                  />
                )}
              </a>
            );
          })}
          <button
            type="button"
            onClick={handleRetake}
            className="ml-auto hidden cursor-pointer py-3 text-slate-600 transition-colors hover:text-slate-900 sm:block"
          >
            Пройти заново
          </button>
        </div>
      </nav>

      {/* Ответ и радар на одном экране */}
      <section id="skills" className={`${WRAP} scroll-mt-32 pb-14 pt-6 sm:pb-20 sm:pt-10`}>
        <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-10">
          <header>
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-slate-900 [overflow-wrap:anywhere] sm:text-6xl">
              {best.faculty.name}
            </h1>
            <p className="mt-4 text-lg text-slate-700 sm:text-xl">
              подходит вам больше всего: совпадение{" "}
              <b className="font-display text-slate-900">
                <CountUp value={best.matchPercent} suffix="%" />
              </b>
            </p>
            {close.length > 0 && (
              <div className="mt-6 text-slate-700">
                Почти так же подходят:
                <ul>
                  {close.map((m) => (
                    <li key={m.faculty.id}>
                      <button
                        type="button"
                        onClick={() => openDirection(m.faculty.id)}
                        className="cursor-pointer py-1 text-left font-medium text-brand-700 underline underline-offset-4"
                      >
                        {m.faculty.name}, {m.matchPercent}%
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </header>
          <SkillRadar data={skillRows.map((s) => ({ name: s.name, percent: s.percent }))} />
        </div>
        <h2 className="mt-8 font-display text-2xl font-bold text-slate-900 sm:text-4xl">Ваши навыки</h2>
        <ul className="mt-6 grid gap-x-16 gap-y-6 md:grid-cols-2">
          {skillRows.map((skill, i) => (
            <li key={skill.id}>
              <div className="flex items-baseline justify-between gap-2 text-lg">
                <span className="font-semibold text-slate-900">{skill.name}</span>
                <span className="font-display font-bold tabular-nums text-slate-900">{skill.percent}%</span>
              </div>
              <Meter value={skill.percent} delay={i * 0.06} className="my-2 h-2.5" />
              <p className="leading-relaxed text-slate-600">{skill.description}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Почему первое место у этого направления */}
      <section id="top" className="scroll-mt-28 bg-ink py-14 text-white sm:py-20">
        <div className={`${WRAP} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-4xl">Почему именно это направление</h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-brand-100">
              {best.faculty.reason} Вот навыки, которые здесь важнее всего, и сколько набрали вы.
            </p>
            <button
              type="button"
              onClick={() => openDirection(best.faculty.id)}
              className="mt-8 h-14 w-full cursor-pointer rounded-full bg-sun-400 px-8 text-lg font-bold text-ink transition-[background-color,transform] hover:bg-sun-500 active:scale-[0.97] sm:w-auto"
            >
              Чем там занимаются
            </button>
          </div>
          <ul className="space-y-6 self-center">
            {whyList.map((c, i) => (
              <li key={c.skillId}>
                <div className="mb-2 flex items-baseline justify-between gap-4 text-lg font-medium">
                  {c.skillName}
                  <span className="font-display text-2xl font-bold">
                    <CountUp value={c.userSkillPercent} suffix="%" />
                  </span>
                </div>
                <Meter
                  value={c.userSkillPercent}
                  delay={i * 0.12}
                  track="bg-white/15"
                  fill="bg-sun-400"
                  className="h-4"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className={`${WRAP} space-y-20 pt-14 sm:pt-20`}>
      <PullChart
        matches={matches}
        selectedId={current.faculty.id}
        onSelect={openDirection}
      />

      {/* Подробно о выбранном направлении */}
      <section id="details" ref={detailsRef} className="scroll-mt-32">
        <h2 className="font-display text-2xl font-bold leading-tight text-slate-900 sm:text-4xl">
          {current.faculty.name}
        </h2>
        <label className="mt-4 block max-w-xl text-sm text-slate-600">
          Показать другое направление
          <span className="relative mt-1.5 block">
            <select
              value={current.faculty.id}
              onChange={(e) => setSelected(e.target.value)}
              className="h-12 w-full cursor-pointer appearance-none truncate rounded-lg border border-slate-300 bg-white pl-3 pr-10 text-base text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/25"
            >
              {matches.map((m) => (
                <option key={m.faculty.id} value={m.faculty.id}>
                  {m.faculty.name}, {m.matchPercent}%
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            />
          </span>
        </label>
        <motion.div
          key={current.faculty.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="mt-6"
        >
          <DirectionDetails match={current} />
        </motion.div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handleRetake}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Пройти тест заново
        </button>
        <Link
          to="/"
          className="inline-flex h-11 items-center font-medium text-brand-700 underline underline-offset-4"
        >
          На главную
        </Link>
      </div>
      </div>
    </div>
  );
};
