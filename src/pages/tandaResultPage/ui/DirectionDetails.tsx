import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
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

/** Раздел, который можно свернуть: открыто главное, остальное по нажатию */
const Card = ({
  title,
  icon,
  children,
  open = false,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
}) => (
  <details open={open} className="group border-t border-slate-300">
    <summary className="flex cursor-pointer list-none items-center gap-2 py-4 font-display text-base font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
      {icon && <span className="text-brand-600">{icon}</span>}
      <h3>{title}</h3>
      <ChevronDown
        aria-hidden="true"
        className="ml-auto h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
      />
    </summary>
    <div className="pb-8 pt-1">{children}</div>
  </details>
);

/** Отметка, что ученик ушёл к преподавателю из подробностей */
export const BACK_KEY = "tanda_result_back";

const som = (n: number) => `${n.toLocaleString("ru-RU")} сом`;

export const DirectionDetails = ({ match }: { match: FacultyMatchResult }) => {
  const { faculty, contributions } = match;
  const info = getDirectionInfo(faculty.id);
  const meta = getDirectionMeta(faculty.id);

  const important = contributions.filter((c) => c.weightSharePercent >= 10);
  const easy = important.filter((c) => c.userSkillPercent >= 50);
  const hard = important.filter((c) => c.userSkillPercent < 50);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="border-b border-slate-300"
    >
      {/* 1. О направлении */}
      <Card
        open
        title="О направлении"
        icon={<GraduationCap className="h-4 w-4" />}
      >
        <div>
          <div className="min-w-0 space-y-4">
            <p className="text-sm leading-relaxed text-slate-700">
              {faculty.description}
            </p>

            {meta.does && (
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-900">
                  Чем занимаешься каждый день
                </p>
                <ul className="space-y-2">
                  {meta.does.map(([t, d]) => (
                    <li key={t} className="flex gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <span>
                        <b className="text-slate-900">{t}:</b> {d}
                      </span>
                    </li>
                  ))}
                </ul>
                {meta.portfolio && (
                  <p className="mt-3 border-l-2 border-sun-400 pl-3.5 text-sm text-slate-700">
                    <b className="text-slate-900">К выпуску соберёшь:</b> {meta.portfolio}
                  </p>
                )}
              </div>
            )}

            <div className="flex items-start gap-2.5 rounded-lg bg-brand-50 p-3.5 text-sm text-slate-800">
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

        </div>
      </Card>

      {/* 2. Навыки и зарплата */}
      <div>
        <Card
          title="Ваши навыки для этого направления"
          icon={<Layers className="h-4 w-4" />}
        >
          <div className="space-y-5">
            <div>
              <p className="mb-2.5 text-sm font-semibold text-brand-700">
                Сильные стороны для этого направления
              </p>
              {easy.length ? (
                <ul className="space-y-2.5">
                  {easy.map((c) => (
                    <li key={c.skillId} className="text-sm">
                      <div className="flex justify-between gap-2 text-slate-800">
                        <span className="font-medium">{c.skillName}</span>
                        <span className="font-display text-sm font-semibold text-brand-700">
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
              <p className="mb-2.5 text-sm font-semibold text-slate-500">
                Стоит подтянуть
              </p>
              {hard.length ? (
                <ul className="space-y-2.5">
                  {hard.map((c) => (
                    <li key={c.skillId} className="text-sm">
                      <div className="flex justify-between gap-2 text-slate-800">
                        <span className="font-medium">{c.skillName}</span>
                        <span className="font-display text-xs font-semibold text-slate-600">
                          {c.userSkillPercent}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-slate-400"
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

        {info.salary && (
        <Card
          open
          title="Зарплата и перспективы"
          icon={<Wallet className="h-4 w-4" />}
        >
          {info.salary && (
            <div className="min-w-0 space-y-4">
              {[
                ["Начинающий", info.salary.salaryBeginner, "bg-brand-400"],
                ["Опытный", info.salary.salaryPro, "bg-brand-600"],
              ].map(([label, value, color]) => (
                <div key={label as string}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-slate-600">{label}</span>
                    <span className="font-display font-bold text-slate-900">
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
            </div>
          )}
        </Card>
        )}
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
                <p className="mb-2 text-sm font-semibold text-slate-500">
                  Где работают выпускники
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {meta.places.map((p) => (
                    <li
                      key={p}
                      className="rounded-md bg-ink px-3 py-1 text-xs font-medium text-white"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-500">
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
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-500">
                  <Users className="h-3.5 w-3.5" />
                  Преподаватели
                </p>
                <ul className="space-y-2">
                  {info.mentors.map((m) => (
                    <li key={m.id}>
                      <Link
                        to={`/mentors/${m.id}`}
                        onClick={() => sessionStorage.setItem(BACK_KEY, "1")}
                        className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white p-2.5 transition-colors hover:border-brand-500 hover:bg-brand-50/40"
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
                className="rounded-lg border border-slate-300 bg-white p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 font-display text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="font-display text-xs text-slate-500">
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
