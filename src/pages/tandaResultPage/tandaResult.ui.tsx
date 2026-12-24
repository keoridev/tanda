import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { CountUp, Meter } from "~shared/ui/motion";
import {
  calculateFacultyMatches,
  calculateSkillLevels,
  readResultOrg,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { DirectionIcon } from "~shared/ui/direction-icon";
import { tone } from "~shared/ui/tones";
import { ScrollTop } from "~shared/lib/react-router/scroll-top";
import { BACK_KEY, DirectionDetails } from "./ui/DirectionDetails";
import { SkillRadar } from "./ui/charts";
import { PullChart } from "./ui/DirectionBoard";

/** Ширина содержимого внутри полос на весь экран */
const WRAP = "mx-auto w-full max-w-6xl px-4 sm:px-6";

const SECTIONS = [
  { id: "skills", label: "Итог" },
  { id: "levels", label: "Навыки" },
  { id: "chart", label: "Все направления", short: "Список" },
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
        return el && el.getBoundingClientRect().top <= 200;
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
      <div className="mx-auto max-w-lg px-4 py-10 text-center sm:py-16">
        <div className="box bg-white p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-gray-900">
            Результатов пока нет
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Пройдите тест, чтобы увидеть свои навыки и подходящее направление.
          </p>
          <Link
            to="/test"
            className="pop mt-6 inline-flex h-13 w-full items-center justify-center bg-brand-600 px-6 font-bold text-white sm:w-auto"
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

      <nav
        aria-label="Разделы результата"
        className="sticky top-[67px] z-20 border-b-[3px] border-[var(--line)] bg-surface sm:top-[78px]"
      >
        <div className={`${WRAP} flex items-center gap-2 py-2.5`}>
          {SECTIONS.map(({ id, label, short }) => {
            const on = id === activeSection;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={on ? "true" : undefined}
                className={`flex-auto whitespace-nowrap rounded-full border-2 border-[var(--line)] px-1.5 py-2 text-center text-sm font-bold transition-colors sm:flex-none sm:px-5 sm:text-base ${
                  on ? "bg-brand-600 text-white" : "bg-white text-slate-900 hover:bg-slate-100"
                }`}
              >
                {short ? (
                  <>
                    <span className="sm:hidden">{short}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </>
                ) : (
                  label
                )}
              </a>
            );
          })}
          <button
            type="button"
            onClick={handleRetake}
            className="ml-auto hidden cursor-pointer py-2 font-bold text-slate-900 underline underline-offset-4 sm:block"
          >
            Пройти заново
          </button>
        </div>
      </nav>

      <div className={`${WRAP} space-y-12 pt-5 sm:space-y-16 sm:pt-8`}>
        {/* Ответ и радар на одном экране */}
        <section id="skills" className="grid scroll-mt-40 gap-4 sm:gap-6 lg:grid-cols-2">
          <header className="box flex flex-col justify-center bg-coral p-5 text-night sm:p-8">
            <p className="font-bold sm:text-lg">Вам больше всего подходит</p>
            <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight [hyphens:auto] [overflow-wrap:break-word] sm:text-4xl">
              {best.faculty.name}
            </h1>
            <div className="mt-4 flex items-center gap-4 sm:mt-6">
              <p className="flex h-24 w-24 shrink-0 -rotate-6 items-center justify-center rounded-full border-[3px] border-night bg-lemon font-display text-2xl font-extrabold sm:h-36 sm:w-36 sm:text-4xl">
                <CountUp value={best.matchPercent} suffix="%" />
              </p>
              <p className="font-medium leading-snug sm:text-lg">{best.faculty.reason}</p>
            </div>
            {close.length > 0 && (
              <div className="mt-5">
                <p className="font-bold">Почти так же подходят</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {close.map((m) => (
                    <li key={m.faculty.id}>
                      <button
                        type="button"
                        onClick={() => openDirection(m.faculty.id)}
                        className="cursor-pointer rounded-2xl border-2 border-night bg-[#fff] px-3 py-2 text-left text-sm font-bold"
                      >
                        {m.faculty.name}, {m.matchPercent}%
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </header>
          <div className="box bg-white px-1 py-3 sm:p-4">
            <h2 className="px-3 font-display text-lg font-bold text-slate-900 sm:text-xl">
              Ваши навыки на графике
            </h2>
            <SkillRadar data={skillRows.map((s) => ({ name: s.name, percent: s.percent }))} />
          </div>
        </section>

        <section id="levels" className="scroll-mt-40">
          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Ваши навыки</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {skillRows.map((skill, i) => (
              <li key={skill.id} className={`box-sm p-4 text-night sm:p-5 ${tone(i)}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-lg font-bold">{skill.name}</span>
                  <span className="font-display text-xl font-bold tabular-nums">{skill.percent}%</span>
                </div>
                <Meter
                  value={skill.percent}
                  delay={(i % 3) * 0.07}
                  track="rounded-full border-2 border-night bg-[#fff]"
                  fill="bg-violet"
                  className="my-3 h-4"
                />
                <p className="text-[0.95rem] leading-relaxed">{skill.description}</p>
              </li>
            ))}
          </ul>

          {/* Почему первое место у этого направления */}
          <div className="box mt-6 grid gap-6 bg-violet p-5 text-white sm:mt-8 sm:p-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <h2 className="font-display text-xl font-bold leading-snug sm:text-3xl">
                Почему именно это направление
              </h2>
              <p className="mt-3 max-w-xl leading-relaxed sm:text-lg">
                Вот навыки, которые здесь важнее всего, и сколько набрали вы.
              </p>
              <button
                type="button"
                onClick={() => openDirection(best.faculty.id)}
                className="pop mt-5 h-13 w-full cursor-pointer bg-lemon px-7 font-bold text-night sm:w-auto"
              >
                Чем там занимаются
              </button>
            </div>
            <ul className="space-y-5 self-center">
              {whyList.map((c, i) => (
                <li key={c.skillId}>
                  <div className="mb-2 flex items-baseline justify-between gap-4 font-bold sm:text-lg">
                    {c.skillName}
                    <span className="font-display text-xl">
                      <CountUp value={c.userSkillPercent} suffix="%" />
                    </span>
                  </div>
                  <Meter
                    value={c.userSkillPercent}
                    delay={i * 0.12}
                    track="rounded-full border-2 border-night bg-[#fff]"
                    fill="bg-lemon"
                    className="h-5"
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <PullChart matches={matches} selectedId={current.faculty.id} onSelect={openDirection} />

        {/* Подробно о выбранном направлении */}
        <section id="details" ref={detailsRef} className="scroll-mt-40">
          <header className="box bg-lemon p-5 text-night sm:p-7">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-[3px] border-night bg-[#fff]">
                <DirectionIcon id={current.faculty.id} className="h-7 w-7" />
              </span>
              <h2 className="min-w-0 font-display text-xl font-bold leading-snug [hyphens:auto] [overflow-wrap:break-word] sm:text-3xl">
                {current.faculty.name}
              </h2>
            </div>
            <label className="mt-4 block max-w-xl text-sm font-bold">
              Показать другое направление
              <span className="relative mt-1.5 block">
                <select
                  value={current.faculty.id}
                  onChange={(e) => setSelected(e.target.value)}
                  className="h-12 w-full cursor-pointer appearance-none truncate rounded-xl border-2 border-night bg-[#fff] pl-3 pr-10 text-base font-medium text-night focus:outline-none focus:ring-4 focus:ring-brand-600"
                >
                  {matches.map((m) => (
                    <option key={m.faculty.id} value={m.faculty.id}>
                      {m.faculty.name}, {m.matchPercent}%
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2"
                />
              </span>
            </label>
          </header>
          <motion.div
            key={current.faculty.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="mt-5 sm:mt-6"
          >
            <DirectionDetails match={current} />
          </motion.div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleRetake}
            className="pop h-13 cursor-pointer bg-brand-600 px-6 font-bold text-white"
          >
            Пройти тест заново
          </button>
          <Link to="/" className="pop inline-flex h-13 items-center justify-center bg-white px-6 font-bold text-slate-900">
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
};
