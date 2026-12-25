import React, { useCallback, useEffect, useState } from "react";
import {
  Application,
  buildReport,
  deleteApplication,
  inPeriod,
  listApplications,
  listTeachers,
  localDay,
  Teacher,
  toCsv,
  topSchools,
} from "~entities/crm";
import { useTandaConfigStore } from "~entities/tanda-config";
import { CountUp } from "~shared/ui/motion";
import { Field } from "./kit";
import { BarList, DaysChart } from "./ReportCharts";
import { dangerBtn, inputCls, secondaryBtn } from "./styles";

const Table: React.FC<{ head: string[]; children: React.ReactNode }> = ({
  head,
  children,
}) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm">
      <thead>
        <tr className="bg-slate-100 text-xs text-slate-900">
          {head.map((h, i) => (
            <th
              key={h}
              className={`py-2.5 font-bold ${i === 0 ? "pl-3 pr-3 text-left" : "px-2 text-right"}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

const num = "px-2 py-2 text-right tabular-nums";

const download = (name: string, csv: string) => {
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
};

export const ReportTab: React.FC = () => {
  const faculties = useTandaConfigStore((s) => s.faculties);
  const org = useTandaConfigStore((s) => s.org);
  const [shown, setShown] = useState(10);
  const [data, setData] = useState<{
    teachers: Teacher[];
    applications: Application[];
  } | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setError("");
    try {
      const [teachers, applications] = await Promise.all([
        listTeachers(true, org, false),
        listApplications(org),
      ]);
      setData({ teachers, applications });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить");
    }
  }, [org]);
  useEffect(() => {
    setData(null);
    reload();
  }, [reload]);

  if (!data) {
    return (
      <p className="text-sm text-slate-500">
        {error || "Загрузка..."}{" "}
        {error && (
          <button type="button" onClick={reload} className="underline">
            Повторить
          </button>
        )}
      </p>
    );
  }

  const applications = inPeriod(data.applications, from, to);
  const report = buildReport(data.teachers, applications);
  const direction = (id: string) => faculties.find((f) => f.id === id);
  const teacherName = (id: string | null) =>
    data.teachers.find((t) => t.id === id)?.name ?? "без мастер-класса";

  const handleDelete = async (a: Application) => {
    if (!window.confirm(`Удалить заявку «${a.name}» безвозвратно?`)) return;
    try {
      await deleteApplication(a.id);
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось удалить");
    }
  };

  const exportTeachers = () =>
    download(
      "преподаватели.csv",
      toCsv([
        ["Преподаватель", "Направление", "Мастер-классов", "Учеников", "Школы"],
        ...report.teachers.map((r) => [
          r.teacher.name,
          direction(r.teacher.directionId)?.name ?? "",
          r.classes,
          r.students,
          r.schools.join(", "),
        ]),
      ]),
    );

  const exportStudents = () =>
    download(
      "ученики.csv",
      toCsv([
        ["Дата", "Имя", "Телефон", "Школа", "Преподаватель", "Тест показал", "Совпадение, %", "Сильные стороны"],
        ...applications.map((a) => [
          localDay(a.createdAt),
          a.name,
          a.phone,
          a.school,
          teacherName(a.teacherId),
          direction(a.directionId)?.name ?? "",
          a.matchPercent,
          a.topSkills.join(", "),
        ]),
      ]),
    );

  const totals: [string, number][] = [
    ["Преподавателей проводили", report.totals.teachers],
    ["Мастер-классов", report.totals.classes],
    ["Учеников привели", report.totals.students],
    ["Школ", report.totals.schools],
  ];
  const card = "min-w-0 box-sm bg-white p-4 sm:p-5";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-3 box-sm bg-white p-4">
        <Field label="С даты">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="По дату">
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={inputCls}
          />
        </Field>
        <button type="button" onClick={reload} className={secondaryBtn}>
          Обновить
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {error}
        </p>
      )}

      <section>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {totals.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end box-sm bg-white p-4">
              <dt className="text-sm font-semibold text-slate-800">{label}</dt>
              <dd className="font-display text-4xl font-extrabold text-brand-700 sm:text-5xl">
                <CountUp value={value} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 max-w-3xl text-sm text-slate-600">
          Мастер-класс = преподаватель + школа + день. Один телефон считается
          одним учеником. Без мастер-класса пришло:{" "}
          {report.totals.selfStudents}.
        </p>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className={`${card} lg:col-span-2`}>
          <h2 className="font-display text-lg font-bold text-slate-900">Ученики по дням</h2>
          <p className="mb-3 text-xs text-slate-500">Последние 30 дней, когда были заявки.</p>
          <DaysChart applications={applications} />
        </div>
        <div className={card}>
          <h2 className="mb-4 font-display text-lg font-bold text-slate-900">Кто привёл больше всех</h2>
          <BarList
            empty="Пока никто не привёл учеников."
            rows={report.teachers.slice(0, 8).map((r) => ({
              label: r.teacher.name,
              hint: direction(r.teacher.directionId)?.code,
              value: r.students,
            }))}
          />
        </div>
        <div className={card}>
          <h2 className="mb-4 font-display text-lg font-bold text-slate-900">Из каких школ</h2>
          <BarList empty="Школ пока нет." tone="sun" rows={topSchools(applications)} />
        </div>
        <div className={`${card} lg:col-span-2`}>
          <h2 className="font-display text-lg font-bold text-slate-900">Что тест советует ученикам</h2>
          <p className="mb-4 text-xs text-slate-500">
            Куда ученикам подходит больше всего по результатам теста. Помогает понять, на какие направления есть интерес.
          </p>
          <BarList
            empty="Пока нет результатов."
            rows={faculties
              .map((f) => ({
                label: f.name,
                value: applications.filter((a) => a.directionId === f.id).length,
              }))
              .sort((a, b) => b.value - a.value)}
          />
        </div>
      </section>

      <section className={card}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            По преподавателям
          </h2>
          <button type="button" onClick={exportTeachers} className={secondaryBtn}>
            Скачать для Excel
          </button>
        </div>
        <Table head={["Преподаватель", "Мастер-классов", "Учеников"]}>
          {report.teachers.map((r) => (
            <tr key={r.teacher.id} className="border-b border-slate-200 hover:bg-slate-50">
              <td className="py-2.5 pl-3 pr-3">
                <span className="text-slate-900">{r.teacher.name}</span>
                <span className="block text-xs text-slate-500">
                  {[direction(r.teacher.directionId)?.code, ...r.schools]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </td>
              <td className={num}>{r.classes}</td>
              <td className={`${num} font-semibold`}>{r.students}</td>
            </tr>
          ))}
        </Table>
      </section>

      <section className={card}>
        <h2 className="mb-2 font-display text-lg font-bold text-slate-900">
          По направлениям
        </h2>
        <Table
          head={[
            "Направление",
            "Преподавателей",
            "Мастер-классов",
            "Привели",
            "Тест советовал",
          ]}
        >
          {faculties.map((f) => {
            const row = report.directions.find((d) => d.directionId === f.id);
            return (
              <tr key={f.id} className="border-b border-slate-200 hover:bg-slate-50">
                <td className="py-2.5 pl-3 pr-3 text-slate-900" title={f.name}>
                  {f.name}
                </td>
                <td className={num}>{row?.teachers ?? 0}</td>
                <td className={num}>{row?.classes ?? 0}</td>
                <td className={`${num} font-semibold`}>{row?.students ?? 0}</td>
                <td className={num}>
                  {applications.filter((a) => a.directionId === f.id).length}
                </td>
              </tr>
            );
          })}
        </Table>
      </section>

      <section className={card}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Ученики ({applications.length})
          </h2>
          <button type="button" onClick={exportStudents} className={secondaryBtn}>
            Скачать для Excel
          </button>
        </div>
        {applications.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">Пока никого.</p>
        ) : (
          <ul className="border-t border-slate-100">
            {applications.slice(0, shown).map((a) => (
              <li
                key={a.id}
                className="flex items-start justify-between gap-3 border-b border-slate-100 py-2"
              >
                <div className="min-w-0 text-sm">
                  <p className="text-slate-900">
                    {a.name}, {a.phone}
                  </p>
                  <p className="text-xs text-slate-500">
                    {localDay(a.createdAt)}, {a.school}, учитель:{" "}
                    {teacherName(a.teacherId)}
                  </p>
                  <p className="mt-1 text-slate-800">
                    {direction(a.directionId)?.name ?? "направление удалено"}, {a.matchPercent}%
                    {a.topSkills.length > 0 && (
                      <span className="text-slate-600">. Сильное: {a.topSkills.join(", ")}</span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(a)}
                  className={dangerBtn}
                >
                  Удалить
                </button>
              </li>
            ))}
          </ul>
        )}
        {applications.length > shown && (
          <button type="button" onClick={() => setShown(shown + 50)} className={`${secondaryBtn} mt-3 w-full sm:w-auto`}>
            Показать ещё {Math.min(50, applications.length - shown)}
          </button>
        )}
      </section>
    </div>
  );
};
