import { ExternalLink } from "lucide-react";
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
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <section className={`rounded-2xl border border-gray-200 bg-white p-5 ${className}`}>
    <h3 className="mb-3 font-semibold text-gray-900">{title}</h3>
    {children}
  </section>
);

const som = (n: number) => `${n.toLocaleString("ru-RU")} сом`;

export const DirectionDetails = ({ match }: { match: FacultyMatchResult }) => {
  const { faculty, contributions } = match;
  const info = getDirectionInfo(faculty.id);
  const meta = getDirectionMeta(faculty.id);
  const lastForecast = info.forecast?.data[info.forecast.data.length - 1];

  // важные для направления навыки: что у ученика уже есть и что подтянуть
  const important = contributions.filter((c) => c.weightSharePercent >= 10);
  const easy = important.filter((c) => c.userSkillPercent >= 50);
  const hard = important.filter((c) => c.userSkillPercent < 50);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Чем здесь занимаются" className="lg:col-span-2">
        <div className="grid items-center gap-6 md:grid-cols-[1fr_280px]">
          <div className="space-y-3 text-gray-700">
            <p>{faculty.description}</p>
            <p className="rounded-xl bg-brand-50 p-3 text-brand-900">
              {faculty.reason}
            </p>
            <div>
              <p className="mb-2 text-sm text-gray-500">Кем можно работать</p>
              <div className="flex flex-wrap gap-2">
                {faculty.professions.map((p) => (
                  <span
                    key={p}
                    className="rounded-full bg-brand-600 px-3 py-1 text-sm text-white"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-500">Срок обучения: {faculty.duration}</p>
          </div>
          <img
            src={faculty.image}
            alt=""
            loading="lazy"
            className="mx-auto aspect-square w-full max-w-[280px] rounded-2xl bg-brand-50 object-contain p-3"
          />
        </div>
      </Card>

      <Card title="Что будет даваться легко, а что сложнее">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-brand-700">Легко</p>
            {easy.length ? (
              <ul className="space-y-2">
                {easy.map((c) => (
                  <li key={c.skillId} className="text-sm text-gray-700">
                    {c.skillName}
                    <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${c.userSkillPercent}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">Пока нет ярких сильных сторон.</p>
            )}
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-sun-600">Придётся подтянуть</p>
            {hard.length ? (
              <ul className="space-y-2">
                {hard.map((c) => (
                  <li key={c.skillId} className="text-sm text-gray-700">
                    {c.skillName}
                    <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-sun-400"
                        style={{ width: `${Math.max(4, c.userSkillPercent)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">Всё нужное у вас уже есть.</p>
            )}
          </div>
        </div>
        <p className="mt-4 text-xs text-gray-500">
          Учитываются навыки, важные для этого направления. Полоса показывает
          ваш уровень по сравнению с вашим самым сильным навыком.
        </p>
      </Card>

      {info.salary ? (
        <Card title={`Сколько зарабатывают: ${info.salary.title}`}>
          {[
            ["Начинающий", info.salary.salaryBeginner, "bg-brand-200"],
            ["Опытный", info.salary.salaryPro, "bg-brand-600"],
          ].map(([label, value, color]) => (
            <div key={label as string} className="mb-4">
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-gray-600">{label}</span>
                <span className="font-semibold text-gray-900">
                  {som(value as number)}
                </span>
              </div>
              <div className="h-3 rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${color}`}
                  style={{ width: `${((value as number) / maxSalary) * 100}%` }}
                />
              </div>
            </div>
          ))}
          <p className="text-sm text-gray-600">{info.salary.description}</p>
          <p className="mt-2 text-xs text-gray-400">
            Примерные данные по рынку, в месяц.
          </p>
        </Card>
      ) : (
        <Card title="О работе и зарплатах">
          <p className="text-gray-600">
            Подробнее о профессиях и заработке по этому направлению расскажет
            преподаватель на мастер-классе или в приёмной комиссии.
          </p>
        </Card>
      )}

      <Card title="Где работают и чем пользуются">
        <p className="mb-2 text-sm text-gray-500">Где работают</p>
        <ul className="mb-4 flex flex-wrap gap-2">
          {meta.places.map((p) => (
            <li
              key={p}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-white"
              style={{ backgroundColor: meta.color }}
            >
              {p}
            </li>
          ))}
        </ul>
        <p className="mb-2 text-sm text-gray-500">Чем пользуются</p>
        {info.tech ? (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {[...info.tech.stack]
              .sort((a, b) => b.importance - a.importance)
              .map((t) => (
                <li
                  key={t.id}
                  className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 p-3 text-center"
                >
                  <span className="text-2xl">{t.icon}</span>
                  <span className="text-xs text-gray-700">{t.name}</span>
                </li>
              ))}
          </ul>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {meta.tools.map((t) => (
              <li key={t} className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm text-gray-800">
                {t}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {info.forecast && lastForecast && (
        <Card title="Будет ли работа">
          <p className="mb-2 text-sm text-gray-600">
            Спрос на «{info.forecast.name}» к {lastForecast.year} году вырастет
            примерно на{" "}
            <span className="font-semibold text-brand-700">
              {lastForecast.growth}%
            </span>{" "}
            по сравнению с {info.forecast.data[0].year} годом.
          </p>
          <ForecastChart data={info.forecast.data} />
          <p className="mt-2 text-xs text-gray-400">
            Оценка. Источники:{" "}
            {info.forecast.sources.map((s) => s.name).join(", ")}
          </p>
        </Card>
      )}

      {info.path && (
        <Card title="Что изучать по шагам" className="lg:col-span-2">
          <ol className="relative space-y-5 border-l-2 border-brand-100 pl-6">
            {info.path.steps.map((step, i) => (
              <li key={step.id} className="relative">
                <span className="absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <p className="font-medium text-gray-900">
                  {step.title}{" "}
                  <span className="text-sm font-normal text-gray-500">
                    · {step.duration}
                  </span>
                </p>
                <p className="text-sm text-gray-600">{step.description}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {step.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-brand-50 px-2 py-0.5 text-xs text-brand-900"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {info.articles.length > 0 && (
        <Card title="Почитать и посмотреть">
          <ul className="space-y-2">
            {info.articles.map((a) => (
              <li key={a.url}>
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-800 hover:border-brand-600 hover:text-brand-700"
                >
                  {a.name}
                  <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {info.mentors.length > 0 && (
        <Card title="Кто преподаёт">
          <ul className="grid gap-3 sm:grid-cols-2">
            {info.mentors.map((m) => (
              <li key={m.id}>
                <Link
                  to={`/mentors/${m.id}`}
                  className="flex items-center gap-3 rounded-xl border border-gray-200 p-3 hover:border-brand-600"
                >
                  <img
                    src={m.image}
                    alt=""
                    loading="lazy"
                    className="h-14 w-14 shrink-0 rounded-full object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block font-medium text-gray-900">{m.name}</span>
                    <span className="block text-xs text-gray-500">{m.teacher}</span>
                    <span className="block text-xs text-gray-400">
                      Опыт: {m.experience}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
};
