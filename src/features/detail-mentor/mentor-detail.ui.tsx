import { mentors } from "~features/tandaMentor/model/data/mentorData";
import {
  FiBriefcase,
  FiClock,
  FiUsers,
  FiBookOpen,
  FiCheckCircle,
  FiStar,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiPhone,
  FiMapPin,
  FiArrowLeft,
} from "react-icons/fi";
import { Check, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { pathKeys } from "~shared/lib/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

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
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="text-sm font-medium text-slate-500 flex items-center gap-2">
            <button
              type="button"
              aria-label="Назад"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
              className="cursor-pointer text-slate-700 hover:text-brand-700 border border-slate-300 rounded-lg p-2"
            >
              <FiArrowLeft size={24} />
            </button>{" "}
            /<span className="text-slate-900"> {mentor.name}</span>
          </nav>
        </div>

        {/* Header */}
        <div className="bg-white rounded-xl border border-slate-300 overflow-hidden mb-12">
          <div className="md:flex">
            {/* Left Column - Photo & Contact */}
            <div className="md:w-1/3 bg-brand-50 p-8 flex flex-col items-center">
              <div className="relative mb-6">
                <img
                  src={mentor.image}
                  alt={mentor.name}
                  className="w-48 h-48 rounded-xl object-cover"
                />
                <div className="absolute -bottom-3 -right-3 bg-brand-600 text-white p-2.5 rounded-full">
                  <FiCheckCircle size={24} />
                </div>
              </div>

              <h1 className="text-2xl font-bold text-slate-900 mb-2 text-center">
                {mentor.name}
              </h1>
              <p className="text-slate-600 text-center mb-4">
                {mentor.profession}
              </p>

              {/* Рейтинг */}
              <div className="flex items-center mb-6">
                <div className="flex text-amber-400 mr-2">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} className="fill-current" />
                  ))}
                </div>
                <span className="text-slate-600 text-sm">
                  {mentor.rating} ({mentor.reviewsCount} отзывов)
                </span>
              </div>

              {/* Контакты */}
              <div className="w-full space-y-3">
                <div className="flex items-center text-slate-600">
                  <FiMail className="mr-3 text-slate-400" size={16} />
                  <span className="text-sm">{mentor.contact.email}</span>
                </div>
                <div className="flex items-center text-slate-600">
                  <FiPhone className="mr-3 text-slate-400" size={16} />
                  <span className="text-sm">{mentor.contact.phone}</span>
                </div>
                <div className="flex items-center text-slate-600">
                  <FiMapPin className="mr-3 text-slate-400" size={16} />
                  <span className="text-sm">{mentor.contact.location}</span>
                </div>
                <div className="flex space-x-3 pt-2">
                  <a
                    href={mentor.contact.github}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <FiGithub size={20} />
                  </a>
                  <a
                    href={mentor.contact.linkedin}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <FiLinkedin size={20} />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column - Main Info */}
            <div className="md:w-2/3 p-5 sm:p-8">
              {/* Статистика */}
              <div className="grid grid-cols-3 gap-3 sm:gap-6 mb-8">
                <div className="text-center">
                  <div className="flex flex-col items-center justify-center gap-1 mb-2 sm:flex-row sm:gap-0">
                    <FiBriefcase className="mr-2 text-brand-600" />
                    <span className="text-2xl font-bold text-slate-900">
                      {mentor.statistics.experience}
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs sm:text-sm">Опыт работы</p>
                </div>
                <div className="text-center">
                  <div className="flex flex-col items-center justify-center gap-1 mb-2 sm:flex-row sm:gap-0">
                    <FiUsers className="mr-2 text-brand-600" />
                    <span className="text-2xl font-bold text-slate-900">
                      {mentor.statistics.students}
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs sm:text-sm">Выпускников</p>
                </div>
                <div className="text-center">
                  <div className="flex flex-col items-center justify-center gap-1 mb-2 sm:flex-row sm:gap-0">
                    <FiClock className="mr-2 text-brand-600" />
                    <span className="text-2xl font-bold text-slate-900">
                      {mentor.statistics.employment}
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs sm:text-sm">Трудоустройство</p>
                </div>
              </div>

              {/* О преподавателе */}
              <div className="mb-8">
                <h2 className="text-xl font-bold text-slate-900 mb-4">
                  О преподавателе
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  {mentor.bio}
                </p>
                <p className="text-slate-600 leading-relaxed">
                  {mentor.extendedBio}
                </p>
              </div>

              {/* Преподаваемый курс */}
              <div className="border-l-2 border-sun-400 pl-5 py-1">
                <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center">
                  <FiBookOpen className="mr-3 text-brand-600" />
                  Преподаваемый курс:
                </h3>
                <p className="text-slate-700 font-medium text-lg">
                  {mentor.teacher}
                </p>
              </div>
            </div>
          </div>
        </div>

        <section className="mb-10">
          <h2 className="mb-4 font-display text-2xl font-bold text-slate-900">Чему вы научитесь</h2>
          <ul className="grid gap-x-10 gap-y-3 md:grid-cols-2">
            {mentor.learningOutcomes.map((outcome) => (
              <li key={outcome} className="flex items-start gap-3 text-slate-700">
                <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                {outcome}
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="mb-4 font-display text-2xl font-bold text-slate-900">
            Программа по курсам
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
            Подробнее о преподавателе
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
              <ul className="flex flex-wrap gap-2">
                {mentor.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-800"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </Fold>
          </div>
        </section>
        <nav
          aria-label="Другие преподаватели"
          className="mt-12 flex flex-col justify-between gap-4 border-t border-slate-300 pt-6 sm:flex-row"
        >
          {prevMentor ? (
            <button
              type="button"
              onClick={() => navigate(pathKeys.mentors.byId(prevMentor.id))}
              className="group flex cursor-pointer items-center gap-4 rounded-lg border border-slate-300 bg-white px-5 py-4 text-left transition-colors hover:border-brand-600 sm:max-w-xs"
            >
              <ArrowLeft size={18} className="shrink-0 text-slate-500 group-hover:text-brand-600" />
              <span className="min-w-0">
                <span className="block text-xs text-slate-500">Предыдущий преподаватель</span>
                <span className="block truncate font-semibold text-slate-900">{prevMentor.name}</span>
                <span className="block truncate text-xs text-slate-500">{prevMentor.profession}</span>
              </span>
            </button>
          ) : (
            <span />
          )}
          {nextMentor && (
            <button
              type="button"
              onClick={() => navigate(pathKeys.mentors.byId(nextMentor.id))}
              className="group flex cursor-pointer items-center justify-end gap-4 rounded-lg border border-slate-300 bg-white px-5 py-4 text-right transition-colors hover:border-brand-600 sm:max-w-xs"
            >
              <span className="min-w-0">
                <span className="block text-xs text-slate-500">Следующий преподаватель</span>
                <span className="block truncate font-semibold text-slate-900">{nextMentor.name}</span>
                <span className="block truncate text-xs text-slate-500">{nextMentor.profession}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-slate-500 group-hover:text-brand-600" />
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};
