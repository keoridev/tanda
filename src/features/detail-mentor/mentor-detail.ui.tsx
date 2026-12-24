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
  <details className="box-sm group bg-white">
    <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
      <span className="min-w-0">
        <span className="block font-bold text-slate-900">{title}</span>
        {hint && <span className="mt-0.5 block text-sm text-slate-600">{hint}</span>}
      </span>
      <ChevronDown
        aria-hidden="true"
        className="ml-auto h-6 w-6 shrink-0 text-slate-900 transition-transform group-open:rotate-180"
      />
    </summary>
    <div className="px-4 pb-5 pt-1">{children}</div>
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
              className="pop h-11 cursor-pointer bg-white px-5 font-bold text-slate-900"
            >
              Назад
            </button>
          </nav>
        </div>

        <header className="box mb-10 grid gap-5 bg-lilac p-5 text-night sm:grid-cols-[14rem_1fr] sm:gap-8 sm:p-8">
          <img
            src={mentor.image}
            alt=""
            className="aspect-square w-full max-w-56 rounded-2xl border-[3px] border-night object-cover"
          />
          <div className="self-end">
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-4xl">
              {mentor.name}
            </h1>
            <p className="mt-3 text-lg font-bold">Ведёт: {mentor.teacher}</p>
            <p className="mt-1 font-medium">
              {mentor.profession}, опыт {mentor.experience}
            </p>
            <p className="mt-4 max-w-2xl leading-relaxed">{mentor.bio}</p>
          </div>
        </header>

        <section className="mb-10">
          <h2 className="mb-4 font-display text-xl font-bold text-slate-900 sm:text-2xl">Чему научит</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {mentor.learningOutcomes.map((outcome) => (
              <li key={outcome} className="box-sm bg-mint p-4 font-medium text-night">
                {outcome}
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="mb-4 font-display text-xl font-bold text-slate-900 sm:text-2xl">
            Программа
          </h2>
          <div className="space-y-4">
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
          <h2 className="mb-4 font-display text-xl font-bold text-slate-900 sm:text-2xl">
            О преподавателе
          </h2>
          <div className="space-y-4">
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
          className="mt-10 flex flex-col justify-between gap-4 sm:flex-row"
        >
          {[prevMentor, nextMentor].map((m, i) =>
            m ? (
              <button
                key={m.id}
                type="button"
                onClick={() => navigate(pathKeys.mentors.byId(m.id))}
                className={`box-sm cursor-pointer bg-white px-5 py-3 text-left text-slate-600 ${i ? "sm:ml-auto sm:text-right" : ""}`}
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
