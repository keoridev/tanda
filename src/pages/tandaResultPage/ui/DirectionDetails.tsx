import { Link } from "react-router-dom";
import {
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  GraduationCap,
  LucideIcon,
  Sparkles,
  Target,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import { FacultyMatchResult, useTandaConfigStore } from "~entities/tanda-config";
import { TeacherPhoto, useTeacherCards } from "~features/tandaMentor";
import { getDirectionInfo, getDirectionMeta } from "../directionInfo";

/** Отметка, что ученик ушёл к преподавателю из подробностей */
export const BACK_KEY = "tanda_result_back";

/** Раздел, который раскрывается по нажатию */
const Fold = ({
  title,
  icon: Icon,
  color,
  children,
}: {
  title: string;
  icon: LucideIcon;
  color: string;
  children: React.ReactNode;
}) => (
  <details className="box-sm group bg-white">
    <summary className="flex cursor-pointer list-none items-center gap-3 p-3 font-bold text-slate-900 sm:p-4 [&::-webkit-details-marker]:hidden">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-night text-night ${color}`}
      >
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
      <h3 className="min-w-0 flex-1">{title}</h3>
      <ChevronDown
        aria-hidden="true"
        className="h-6 w-6 shrink-0 transition-transform group-open:rotate-180"
      />
    </summary>
    <div className="px-4 pb-5 pt-2 text-slate-700 sm:px-5">{children}</div>
  </details>
);

/** Цветной блок с заголовком */
const Block = ({
  title,
  icon: Icon,
  color,
  className = "",
  children,
}: {
  title: string;
  icon: LucideIcon;
  color: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={`box p-4 text-night sm:p-6 ${color} ${className}`}>
    <h3 className="mb-3 flex items-center gap-2.5 font-display text-base font-bold sm:text-lg">
      <Icon aria-hidden="true" className="h-6 w-6 shrink-0" />
      {title}
    </h3>
    {children}
  </div>
);

const Chips = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-2">
    {items.map((item) => (
      <li key={item} className="rounded-2xl border-2 border-night bg-[#fff] px-3 py-1.5 text-sm font-bold">
        {item}
      </li>
    ))}
  </ul>
);

const som = (n: number) => `${n.toLocaleString("ru-RU")} сом`;

export const DirectionDetails = ({ match }: { match: FacultyMatchResult }) => {
  const { faculty, contributions } = match;
  const info = getDirectionInfo(faculty.id);
  const org = useTandaConfigStore((s) => s.org);
  const teachers = useTeacherCards(org).filter((t) => t.directionId === faculty.id);
  const meta = getDirectionMeta(faculty.id);
  const important = contributions.filter((c) => c.weightSharePercent >= 10);
  const tools = info.tech
    ? [...info.tech.stack].sort((a, b) => b.importance - a.importance).map((t) => t.name)
    : meta.tools;
  // «9 класс: …· 11 класс: …» показываем двумя отдельными строками
  const durations = faculty.duration.split(" · ");

  return (
    <div className="space-y-5 sm:space-y-6">
      <p className="box-sm bg-white p-4 leading-relaxed text-slate-900 sm:p-5 sm:text-lg">
        {faculty.description}
      </p>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-2">
        {meta.does && (
          <Block title="Что придётся делать" icon={Sparkles} color="bg-lilac">
            <ul className="space-y-2.5">
              {meta.does.map((d) => (
                <li key={d} className="flex gap-3 rounded-xl border-2 border-night bg-[#fff] p-3 font-medium leading-snug">
                  <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={3} />
                  {d}
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block title={info.salary ? "Зарплата в месяц" : "Сколько учиться"} icon={info.salary ? Wallet : GraduationCap} color="bg-mint">
          {info.salary && (
            <>
              <dl className="flex flex-wrap gap-x-8 gap-y-3">
                {[
                  ["в начале", info.salary.salaryBeginner],
                  ["с опытом", info.salary.salaryPro],
                ].map(([name, value]) => (
                  <div key={name} className="flex flex-col-reverse">
                    <dt className="font-medium">{name}</dt>
                    <dd className="font-display text-2xl font-bold">{som(Number(value))}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="mb-3 mt-6 flex items-center gap-2.5 font-display text-base font-bold sm:text-lg">
                <GraduationCap aria-hidden="true" className="h-6 w-6 shrink-0" />
                Сколько учиться
              </h3>
            </>
          )}
          <Chips items={durations} />
        </Block>

        <Block title="Кем работать" icon={Briefcase} color="bg-lemon">
          <Chips items={faculty.professions} />
          {meta.places.length > 0 && (
            <>
              <h4 className="mb-1 mt-4 font-bold">Где работать</h4>
              <p>{meta.places.join(", ")}</p>
            </>
          )}
        </Block>

        {(tools.length > 0 || meta.portfolio) && (
          <Block title="С чем работают" icon={Wrench} color="bg-peach">
            <Chips items={tools} />
            {meta.portfolio && (
              <>
                <h4 className="mb-1 mt-4 font-bold">Работа к выпуску</h4>
                <p>{meta.portfolio}</p>
              </>
            )}
          </Block>
        )}
      </div>

      <div className="space-y-4">
        <Fold title="Ваши навыки для этого направления" icon={Target} color="bg-lilac">
          <table className="w-full max-w-md">
            <tbody>
              {important.map((c) => (
                <tr key={c.skillId} className="border-b border-slate-200 last:border-0">
                  <th scope="row" className="py-2 text-left font-medium text-slate-900">
                    {c.skillName}
                    {c.userSkillPercent < 50 && (
                      <span className="font-normal text-slate-600">, стоит подтянуть</span>
                    )}
                  </th>
                  <td className="py-2 text-right font-display font-bold tabular-nums text-slate-900">
                    {c.userSkillPercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Fold>

        {teachers.length > 0 && (
          <Fold title="Кто преподаёт" icon={Users} color="bg-mint">
            <ul className="space-y-3">
              {teachers.map((m) => (
                <li key={m.id}>
                  <Link
                    to={`/mentors/${m.id}`}
                    onClick={() => sessionStorage.setItem(BACK_KEY, "1")}
                    className="group/m flex items-center gap-4"
                  >
                    <TeacherPhoto teacher={m} className="h-16 w-16 rounded-xl border-2 text-xl" />
                    <span>
                      <span className="block font-bold text-slate-900 underline underline-offset-4 group-hover/m:text-brand-700">
                        {m.name}
                      </span>
                      <span className="block text-sm text-slate-600">{m.profile?.subject || m.profile?.position}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Fold>
        )}

        {info.path && (
          <Fold title="Что можно учить уже сейчас" icon={BookOpen} color="bg-peach">
            <ol className="max-w-2xl list-decimal space-y-3 pl-5 marker:font-bold">
              {info.path.steps.map((step) => (
                <li key={step.id}>
                  <span className="font-bold text-slate-900">{step.title}</span>, {step.duration}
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
