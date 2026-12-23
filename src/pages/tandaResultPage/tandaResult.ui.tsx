import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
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
  const handleRetake = () => navigate("/test");

  if (wrongOrg) return null;

  if (!matches.length) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="bg-white p-8">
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
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-16 pt-2 sm:px-6">
      <ScrollTop />

      <nav
        aria-label="Разделы результата"
        className="sticky top-[65px] z-20 -mx-4 flex items-center gap-1.5 border-b border-slate-300 bg-surface/95 px-4 py-2.5 backdrop-blur sm:top-[73px] sm:-mx-6 sm:px-6"
      >
        {SECTIONS.map(({ id, label, rest }) => {
          const on = id === activeSection;
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={on ? "true" : undefined}
              className={`inline-flex h-10 flex-1 items-center justify-center whitespace-pre rounded-lg border px-1 text-[13px] font-medium transition-colors sm:flex-none sm:px-3.5 sm:text-sm ${
                on
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700"
              }`}
            >
              {label}
              {rest && <span className="hidden sm:inline">{rest}</span>}
            </a>
          );
        })}
        <button
          type="button"
          onClick={handleRetake}
          className="ml-auto hidden h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-500 sm:inline-flex"
        >
          Пройти заново
        </button>
      </nav>

      <header className="pt-6">
        <h1 className="max-w-3xl font-display text-3xl font-bold leading-tight text-slate-900 sm:text-5xl">
          Вам ближе всего «{best.faculty.name}»
        </h1>
        <p className="mt-3 text-lg text-slate-700">Совпадение {best.matchPercent}%</p>
        {close.length > 0 && (
          <div className="mt-3 text-slate-700">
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

      {/* Радар навыков: первый блок после ответа */}
      <section id="skills" className="scroll-mt-32 bg-white p-5 sm:scroll-mt-36 sm:p-8">
        <h2 className="mb-6 font-display text-2xl font-bold text-slate-900">Ваши навыки</h2>
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <SkillRadar
            data={skillRows.map((s) => ({
              name: s.name,
              percent: s.percent,
            }))}
          />
          <ul className="space-y-4">
            {skillRows.map((skill) => (
              <li key={skill.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-slate-900">{skill.name}</span>
                  <span className="font-display font-semibold tabular-nums text-slate-900">
                    {skill.percent}%
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">{skill.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Почему первое место у этого направления */}
      <section
        id="top"
        className="scroll-mt-32 bg-ink px-5 py-8 text-white sm:scroll-mt-36 sm:p-10"
      >
        <h2 className="font-display text-2xl font-bold">Почему именно это направление</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-brand-100">
          {best.faculty.reason} Вот что здесь важнее всего и сколько набрали вы:
        </p>
        <table className="mt-5 w-full max-w-md">
          <tbody>
            {whyList.map((c) => (
              <tr key={c.skillId}>
                <th scope="row" className="py-1.5 text-left font-medium">
                  {c.skillName}
                </th>
                <td className="py-1.5 text-right font-display font-semibold tabular-nums">
                  {c.userSkillPercent}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          onClick={() => openDirection(best.faculty.id)}
          className="mt-7 h-12 w-full cursor-pointer rounded-lg bg-sun-400 px-6 font-bold text-ink transition-colors hover:bg-sun-500 sm:w-auto"
        >
          Чем там занимаются
        </button>
      </section>

      <PullChart
        matches={matches}
        selectedId={current.faculty.id}
        onSelect={openDirection}
      />

      {/* Подробно о выбранном направлении */}
      <section id="details" ref={detailsRef} className="scroll-mt-32 pt-4 sm:scroll-mt-36">
        <h2 className="font-display text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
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
        <div className="mt-6">
          <DirectionDetails key={current.faculty.id} match={current} />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handleRetake}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Пройти тест заново
        </button>
        <Link
          to="/"
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:border-slate-500"
        >
          На главную
        </Link>
      </div>
    </div>
  );
};
