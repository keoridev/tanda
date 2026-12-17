import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Layers,
  Route,
  Users,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FacultyMatchResult } from "~entities/tanda-config";
import {
  getDirectionInfo,
  getDirectionMeta,
  maxSalary,
} from "../directionInfo";
import { ForecastChart } from "./charts";

const Card = ({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) => (
  <section
    className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs ${className}`}
  >
    <h3 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-slate-900">
      {icon && <span className="text-brand-600">{icon}</span>}
      <span>{title}</span>
    </h3>
    {children}
  </section>
);

const som = (n: number) => `${n.toLocaleString("ru-RU")} сом`;

export const DirectionDetails = ({ match }: { match: FacultyMatchResult }) => {
  const { faculty, contributions } = match;
  const info = getDirectionInfo(faculty.id);
  const meta = getDirectionMeta(faculty.id);
  const lastForecast = info.forecast?.data[info.forecast.data.length - 1];

  const important = contributions.filter((c) => c.weightSharePercent >= 10);
  const easy = important.filter((c) => c.userSkillPercent >= 50);
  const hard = important.filter((c) => c.userSkillPercent < 50);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="space-y-5"
    >
      {/* 1. О направлении */}
      <Card
        title="О направлении"
        icon={<GraduationCap className="h-4 w-4" />}
      >
        <div className="grid items-center gap-6 md:grid-cols-[1fr_220px]">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-xl font-bold text-slate-900">
                {faculty.name}
              </h4>
              <span className="rounded-full bg-brand-50 px-3 py-0.5 font-mono text-xs font-bold text-brand-700">
                {match.matchPercent}% совпадение
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              {faculty.description}
            </p>

            <div className="flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50/60 p-3.5 text-sm text-slate-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <p>{faculty.reason}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {faculty.professions.map((p) => (
                <span
                  key={p}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800"
                >
                  {p}
                </span>
              ))}
            </div>

            <p className="text-xs text-slate-500">
              Срок обучения:{" "}
              <span className="font-medium text-slate-700">
                {faculty.duration}
              </span>
            </p>
          </div>

          <img
            src={faculty.image}
            alt=""
            loading="lazy"
            className="mx-auto aspect-square w-full max-w-[200px] rounded-2xl border border-slate-100 bg-slate-50 object-contain p-3"
          />
        </div>
      </Card>

      {/* 2. Баланс 2 колонок: Навыки + Зарплата/Прогноз */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="Что дастся легко, а что подтянуть"
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="space-y-5">
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-brand-700">
                Ваша сильная база
              </p>
              {easy.length ? (
                <ul className="space-y-2.5">
                  {easy.map((c) => (
                    <li key={c.skillId} className="text-sm">
                      <div className="flex justify-between gap-2 text-slate-800">
                        <span className="font-medium">{c.skillName}</span>
                        <span className="font-mono text-xs font-semibold text-brand-700">
                          {c.userSkillPercent}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-brand-600"
                          style={{ width: `${c.userSkillPercent}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">
                  Опорные навыки ещё предстоит развить во время учёбы.
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-amber-700">
                Зона роста
              </p>
              {hard.length ? (
                <ul className="space-y-2.5">
                  {hard.map((c) => (
                    <li key={c.skillId} className="text-sm">
                      <div className="flex justify-between gap-2 text-slate-800">
                        <span className="font-medium">{c.skillName}</span>
                        <span className="font-mono text-xs font-semibold text-amber-700">
                          {c.userSkillPercent}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-amber-500"
                          style={{ width: `${Math.max(6, c.userSkillPercent)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-600">
                  Все ключевые навыки для этого направления у вас уже развиты.
                </p>
              )}
            </div>
          </div>
        </Card>

        <Card
          title="Зарплата и перспективы"
          icon={<Wallet className="h-4 w-4" />}
        >
          {info.salary ? (
            <div className="min-w-0 space-y-4">
              {[
                ["Начинающий", info.salary.salaryBeginner, "bg-brand-400"],
                ["Опытный", info.salary.salaryPro, "bg-brand-600"],
              ].map(([label, value, color]) => (
                <div key={label as string}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-slate-600">{label}</span>
                    <span className="font-mono font-bold text-slate-900">
                      {som(value as number)}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${color}`}
                      style={{
                        width: `${((value as number) / maxSalary) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
              {info.forecast && lastForecast && (
                <div className="border-t border-slate-100 pt-4">
                  <p className="mb-2 text-xs text-slate-600">
                    Прогноз роста спроса к {lastForecast.year} году:{" "}
                    <strong className="font-mono text-brand-700">
                      +{lastForecast.growth}%
                    </strong>
                  </p>
                  <ForecastChart data={info.forecast.data} />
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-slate-600">
              Подробнее о доходах и карьерном росте выпускников этого направления
              расскажет куратор приёмной комиссии.
            </p>
          )}
        </Card>
      </div>

      {/* 3. Объединённый блок: Стек, места работы, преподаватели и материалы */}
      <Card
        title="Практика, инструменты и преподаватели"
        icon={<Briefcase className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="min-w-0 space-y-4">
            {meta.places.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Где работают выпускники
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {meta.places.map((p) => (
                    <li
                      key={p}
                      className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Инструменты
              </p>
              {info.tech ? (
                <ul className="flex flex-wrap gap-2">
                  {[...info.tech.stack]
                    .sort((a, b) => b.importance - a.importance)
                    .map((t) => (
                      <li
                        key={t.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800"
                      >
                        <span className="text-sm">{t.icon}</span>
                        <span>{t.name}</span>
                      </li>
                    ))}
                </ul>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {meta.tools.map((t) => (
                    <li
                      key={t}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="min-w-0 space-y-4">
            {info.mentors.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Users className="h-3.5 w-3.5" />
                  Преподаватели
                </p>
                <ul className="space-y-2">
                  {info.mentors.map((m) => (
                    <li key={m.id}>
                      <Link
                        to={`/mentors/${m.id}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 p-2.5 transition-colors hover:border-brand-500 hover:bg-brand-50/40"
                      >
                        <img
                          src={m.image}
                          alt=""
                          loading="lazy"
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-slate-900">
                            {m.name}
                          </span>
                          <span className="block truncate text-xs text-slate-500">
                            {m.teacher} · Опыт {m.experience}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {info.articles.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <BookOpen className="h-3.5 w-3.5" />
                  Полезные материалы
                </p>
                <ul className="space-y-1.5">
                  {info.articles.slice(0, 4).map((a) => (
                    <li key={a.url}>
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-brand-500 hover:text-brand-700"
                      >
                        <span className="truncate">{a.name}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* 4. Дорожная карта (если есть) */}
      {info.path && (
        <Card
          title="План обучения по шагам"
          icon={<Route className="h-4 w-4" />}
        >
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {info.path.steps.map((step, i) => (
              <li
                key={step.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 font-mono text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    {step.duration}
                  </span>
                </div>
                <p className="font-semibold text-sm text-slate-900">
                  {step.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </motion.div>
  );
};
