import { mentors } from "~features/tandaMentor/model/data/mentorData";
import { ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { pathKeys } from "~shared/lib/react-router";

/** Сворачиваемый раздел */
const Fold = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <details className="group border-t border-slate-300">
    <summary className="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
      <span className="min-w-0">
        <span className="block font-semibold text-slate-900">{title}</span>
        {hint && <span className="mt-0.5 block text-sm text-slate-600">{hint}</span>}
      </span>
      <ChevronDown
        aria-hidden="true"
        className="ml-auto h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
      />
    </summary>
    <div className="pb-6 pt-1">{children}</div>
  </details>
);

const BulletList = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <h3 className="mb-2 font-semibold text-slate-900">{title}</h3>
    <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700 marker:text-slate-400">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>
);

interface MentorDetailPageProps {
  mentorId?: string;
}

export const MentorDetailPage: React.FC<MentorDetailPageProps> = ({
  mentorId,
}) => {
  const navigate = useNavigate();
  const currentIndex = mentors.findIndex((m) => m.id === mentorId);
  const prevMentor = currentIndex > 0 ? mentors[currentIndex - 1] : null;
  const nextMentor =
    currentIndex < mentors.length - 1 ? mentors[currentIndex + 1] : null;
  const mentor = mentors.find((m) => m.id === mentorId) || mentors[0];

  if (!mentor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Ментор не найден</h2>
          <p>Пожалуйста, вернитесь на страницу менторов</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-[1104px] mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="text-sm font-medium text-slate-500 flex items-center gap-2">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
              className="cursor-pointer py-2 text-base text-brand-700 underline underline-offset-4"
            >
              Назад
            </button>
          </nav>
        </div>

        <header className="mb-12 grid gap-6 sm:grid-cols-[14rem_1fr] sm:gap-10">
          <img
            src={mentor.image}
            alt=""
            className="aspect-square w-full max-w-56 object-cover"
          />
          <div className="self-end">
            <h1 className="font-display text-3xl font-bold leading-tight text-slate-900 sm:text-5xl">
              {mentor.name}
            </h1>
            <p className="mt-3 text-lg text-slate-800">Ведёт: {mentor.teacher}</p>
            <p className="mt-1 text-slate-600">
              {mentor.profession}, опыт {mentor.experience}
            </p>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-700">{mentor.bio}</p>
          </div>
        </header>

        <section className="mb-10">
          <h2 className="mb-4 font-display text-2xl font-bold text-slate-900">Чему научит</h2>
          <ul className="list-disc gap-x-12 space-y-2 pl-5 text-slate-800 marker:text-slate-400 md:columns-2">
            {mentor.learningOutcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="mb-4 font-display text-2xl font-bold text-slate-900">
            Программа
          </h2>
          <div className="border-b border-slate-300">
            {mentor.courseProgram.map((year) => (
              <Fold key={year.year} title={year.title} hint={year.description}>
                <div className="grid gap-6 md:grid-cols-3">
                  {year.semesters.map((semester) => (
                    <BulletList key={semester.name} title={semester.name} items={semester.topics} />
                  ))}
                  <BulletList
                    title={year.year === 3 ? "Финальные проекты" : "Итоговые проекты"}
                    items={year.projects}
                  />
                </div>
              </Fold>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-4 font-display text-2xl font-bold text-slate-900">
            О преподавателе
          </h2>
          <div className="border-b border-slate-300">
            <Fold title="Расписание и консультации">
              <div className="grid gap-6 md:grid-cols-2">
                <BulletList title="Лекции" items={mentor.schedule.lectures} />
                <BulletList title="Консультации" items={mentor.schedule.consultations} />
              </div>
            </Fold>
            <Fold title="Образование и сертификаты">
              <div className="grid gap-6 md:grid-cols-2">
                <ul className="space-y-4">
                  {mentor.education.map((edu) => (
                    <li key={edu.degree}>
                      <p className="font-semibold text-slate-900">{edu.degree}</p>
                      <p className="text-sm text-slate-600">
                        {edu.institution}, {edu.period}
                      </p>
                      <p className="text-sm text-slate-500">{edu.grade}</p>
                    </li>
                  ))}
                </ul>
                <BulletList
                  title="Сертификаты"
                  items={mentor.certifications.map((c) => `${c.name} (${c.year})`)}
                />
              </div>
            </Fold>
            <Fold title="Чем владеет">
              <p className="max-w-2xl leading-relaxed text-slate-700">{mentor.skills.join(", ")}</p>
            </Fold>
          </div>
        </section>
        <nav
          aria-label="Другие преподаватели"
          className="mt-12 flex flex-col justify-between gap-4 border-t border-slate-300 pt-6 sm:flex-row"
        >
          {[prevMentor, nextMentor].map((m, i) =>
            m ? (
              <button
                key={m.id}
                type="button"
                onClick={() => navigate(pathKeys.mentors.byId(m.id))}
                className={`cursor-pointer py-1 text-left text-slate-600 ${i ? "sm:ml-auto sm:text-right" : ""}`}
              >
                {i ? "Следующий" : "Предыдущий"}
                <span className="block font-semibold text-slate-900 underline underline-offset-4">
                  {m.name}
                </span>
              </button>
            ) : null,
          )}
        </nav>
      </div>
    </div>
  );
};
