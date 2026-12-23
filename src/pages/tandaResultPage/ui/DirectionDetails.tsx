import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { FacultyMatchResult } from "~entities/tanda-config";
import { getDirectionInfo, getDirectionMeta } from "../directionInfo";

/** Отметка, что ученик ушёл к преподавателю из подробностей */
export const BACK_KEY = "tanda_result_back";

/** Раздел, который раскрывается по нажатию */
const Fold = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <details className="group border-t border-slate-300">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
      <h3>{title}</h3>
      <ChevronDown
        aria-hidden="true"
        className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
      />
    </summary>
    <div className="pb-7 text-slate-700">{children}</div>
  </details>
);

const Fact = ({ name, children }: { name: string; children: React.ReactNode }) => (
  <div className="sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4">
    <dt className="text-slate-600">{name}</dt>
    <dd className="text-slate-900">{children}</dd>
  </div>
);

const som = (n: number) => `${n.toLocaleString("ru-RU")} сом`;

export const DirectionDetails = ({ match }: { match: FacultyMatchResult }) => {
  const { faculty, contributions } = match;
  const info = getDirectionInfo(faculty.id);
  const meta = getDirectionMeta(faculty.id);
  const important = contributions.filter((c) => c.weightSharePercent >= 10);
  const tools = info.tech
    ? [...info.tech.stack].sort((a, b) => b.importance - a.importance).map((t) => t.name)
    : meta.tools;

  return (
    <div>
      <p className="max-w-2xl text-lg leading-relaxed text-slate-800">{faculty.description}</p>

      {meta.does && (
        <>
          <h3 className="mt-6 font-semibold text-slate-900">Что придётся делать</h3>
          <ul className="mt-2 max-w-2xl list-disc space-y-1.5 pl-5 text-slate-800 marker:text-slate-400">
            {meta.does.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      )}

      <dl className="mt-7 max-w-3xl space-y-3">
        <Fact name="Кем работать">{faculty.professions.join(", ")}</Fact>
        {meta.places.length > 0 && <Fact name="Где работать">{meta.places.join(", ")}</Fact>}
        {info.salary && (
          <Fact name="Зарплата">
            от {som(info.salary.salaryBeginner)} в начале, до {som(info.salary.salaryPro)} с опытом
          </Fact>
        )}
        {tools.length > 0 && <Fact name="С чем работают">{tools.join(", ")}</Fact>}
        {meta.portfolio && <Fact name="Работа к выпуску">{meta.portfolio}</Fact>}
        <Fact name="Сколько учиться">{faculty.duration.replace(/ · /g, ", ")}</Fact>
      </dl>

      <div className="mt-8 border-b border-slate-300">
        <Fold title="Ваши навыки для этого направления">
          <table className="w-full max-w-md">
            <tbody>
              {important.map((c) => (
                <tr key={c.skillId}>
                  <th scope="row" className="py-1.5 text-left font-normal text-slate-900">
                    {c.skillName}
                    {c.userSkillPercent < 50 && (
                      <span className="text-slate-600">, стоит подтянуть</span>
                    )}
                  </th>
                  <td className="py-1.5 text-right font-display font-semibold tabular-nums text-slate-900">
                    {c.userSkillPercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Fold>

        {info.mentors.length > 0 && (
          <Fold title="Кто преподаёт">
            <ul className="space-y-4">
              {info.mentors.map((m) => (
                <li key={m.id}>
                  <Link
                    to={`/mentors/${m.id}`}
                    onClick={() => sessionStorage.setItem(BACK_KEY, "1")}
                    className="group/m flex items-center gap-4"
                  >
                    <img
                      src={m.image}
                      alt=""
                      loading="lazy"
                      className="h-16 w-16 shrink-0 object-cover"
                    />
                    <span>
                      <span className="block font-semibold text-slate-900 underline underline-offset-4 group-hover/m:text-brand-700">
                        {m.name}
                      </span>
                      <span className="block text-sm text-slate-600">{m.teacher}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Fold>
        )}

        {info.path && (
          <Fold title="Что можно учить уже сейчас">
            <ol className="max-w-2xl list-decimal space-y-3 pl-5 marker:text-slate-500">
              {info.path.steps.map((step) => (
                <li key={step.id}>
                  <span className="font-medium text-slate-900">{step.title}</span>, {step.duration}
                  <span className="block text-sm leading-relaxed">{step.description}</span>
                </li>
              ))}
            </ol>
          </Fold>
        )}
      </div>
    </div>
  );
};
