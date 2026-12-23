import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Compass, RotateCcw } from "lucide-react";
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

/** Отдельный блок страницы: заголовок, одна строка «что это» и содержимое */
const Block = ({
  id,
  title,
  hint,
  aside,
  refEl,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  aside?: React.ReactNode;
  refEl?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}) => (
  <section
    id={id}
    ref={refEl}
    className="scroll-mt-32 sm:scroll-mt-36 rounded-xl border border-slate-300 bg-white p-5 sm:p-8"
  >
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
          {title}
        </h2>
        {hint && <p className="mt-1 text-sm text-slate-600">{hint}</p>}
      </div>
      {aside}
    </div>
    {children}
  </section>
);

const SECTIONS = [
  { id: "skills", label: "Навыки" },
  { id: "top", label: "Лучшее" },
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
  const chipsRef = useRef<HTMLDivElement>(null);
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

  // выбранный код держим на виду в прокручиваемом ряду
  useEffect(() => {
    const row = chipsRef.current;
    const chip = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!row || !chip) return;
    const shift = chip.getBoundingClientRect().left - row.getBoundingClientRect().left;
    row.scrollBy({ left: shift - (row.clientWidth - chip.offsetWidth) / 2 });
  }, [selected, matches]);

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
          <RotateCcw className="h-3.5 w-3.5" />
          Пройти заново
        </button>
      </nav>

      <header className="pt-4">
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Ваш результат
        </h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-slate-700">
          Больше всего вам подходит{" "}
          <strong className="mark font-semibold text-slate-900">{best.faculty.name}</strong>:
          совпадение {best.matchPercent}%.{" "}
          <a
            href="#top"
            className="whitespace-nowrap font-medium text-brand-700 underline underline-offset-4"
          >
            Почему?
          </a>
        </p>
        {close.length > 0 && (
          <div className="mt-2 text-sm text-slate-700">
            Почти наравне:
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

      {/* Блок 1: радар навыков, первый блок после ответа */}
      <Block
        id="skills"
        title="Какие у вас сильные стороны"
        hint="Чем дальше точка от центра, тем лучше навык получился в тесте."
      >
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <SkillRadar
            data={skillRows.map((s) => ({
              name: s.name,
              percent: s.percent,
            }))}
          />
          <ul className="space-y-4">
            {skillRows.map((skill, idx) => (
              <li key={skill.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-slate-900">{skill.name}</span>
                  <span className="font-display font-bold tabular-nums text-slate-900">
                    {skill.percent}%
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${idx < 3 ? "bg-brand-600" : "bg-slate-400"}`}
                    style={{ width: `${skill.percent}%` }}
                  />
                </div>
                {idx < 3 && (
                  <p className={`mt-1.5 text-sm leading-relaxed text-slate-600 ${idx > 0 ? "hidden sm:block" : ""}`}>
                    {skill.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Block>

      {/* Блок 2: лучшее направление */}
      <section
        id="top"
        className="scroll-mt-32 sm:scroll-mt-36 rounded-xl bg-ink px-5 py-8 text-white sm:px-8 sm:py-10"
      >
        <h2 className="font-display text-xl font-bold sm:text-2xl">
          Какое направление вам подходит больше всего
        </h2>
        <div className="mt-6 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="font-display text-2xl font-bold leading-tight sm:text-4xl">
              {best.faculty.name}
            </p>
            <p className="mt-3 max-w-xl leading-relaxed text-brand-100">
              {best.faculty.description}
            </p>
            <p className="mt-6 font-display font-semibold">Почему именно оно</p>
            <ul className="mt-2 max-w-xl divide-y divide-white/15 border-y border-white/15">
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
              className="mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-sun-400 px-6 text-base font-bold text-ink transition-colors hover:bg-sun-500 sm:w-auto"
            >
              Что я получу
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="order-first md:order-none md:text-right">
            <p
              aria-label={`Совпадение ${best.matchPercent}%`}
              className="font-display text-7xl font-extrabold leading-none tabular-nums text-sun-400 sm:text-8xl"
            >
              {best.matchPercent}
              <span className="text-4xl sm:text-5xl">%</span>
            </p>
            <p className="mt-1 text-brand-100">совпадение с вашими навыками</p>
          </div>
        </div>
      </section>

      {/* Блок 3: все направления */}
      <PullChart
        matches={matches}
        selectedId={current.faculty.id}
        onSelect={openDirection}
      />

      {/* Блок 4: подробно о выбранном направлении */}
      <Block
        id="details"
        refEl={detailsRef}
        title={`Подробнее: ${current.faculty.name}`}
        hint="Выберите другое направление, чтобы сравнить."
        aside={
          <span className="font-display text-3xl font-bold tabular-nums text-brand-700">
            {current.matchPercent}%
          </span>
        }
      >
        <div ref={chipsRef} className="-mx-5 flex flex-nowrap gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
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
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-brand-600"
                }`}
              >
                <span className="whitespace-nowrap">{m.faculty.code}</span>
                <span className="text-xs">{m.matchPercent}%</span>
              </button>
            );
          })}
        </div>
        <div className="mt-8">
          <DirectionDetails key={current.faculty.id} match={current} />
        </div>
      </Block>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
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
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:border-slate-500"
        >
          <ArrowLeft className="h-4 w-4" />
          На главную
        </Link>
      </div>
    </div>
  );
};
