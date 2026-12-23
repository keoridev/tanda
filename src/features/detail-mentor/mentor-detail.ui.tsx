import { mentors } from "~features/tandaMentor/model/data/mentorData";
import {
  FiBriefcase,
  FiClock,
  FiUsers,
  FiBookOpen,
  FiCheckCircle,
  FiAward,
  FiCode,
  FiTarget,
  FiCalendar,
  FiStar,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiPhone,
  FiMapPin,
  FiArrowLeft,
} from "react-icons/fi";
import { styled } from "@mui/material/styles";
import { Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import { ChevronDown } from "lucide-react";
import type { AccordionProps, AccordionSummaryProps } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { pathKeys } from "~shared/lib/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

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

  const StyledAccordion = styled(Accordion)<AccordionProps>(() => ({
    "&": {
      boxShadow: "none",
      border: "none",
      backgroundColor: "transparent",
      "&::before": {
        display: "none",
      },
      "&.Mui-expanded": {
        margin: "0",
      },
    },
  }));

  const StyledAccordionSummary = styled(
    AccordionSummary
  )<AccordionSummaryProps>(() => ({
    "&": {
      padding: "12px 16px",
      minHeight: "auto",
      borderRadius: "8px",
      transition: "all 0.2s ease-in-out",
      backgroundColor: "transparent",
      border: "1px solid var(--field-border)",
      marginBottom: "8px",
      "&:hover": {
        backgroundColor: "var(--field-bg-soft)",
      },
      "&.Mui-expanded": {
        minHeight: "auto",
        borderBottomLeftRadius: "0",
        borderBottomRightRadius: "0",
        borderBottom: "none",
        marginBottom: "0",
      },
    },
    "& .MuiAccordionSummary-content": {
      margin: "0",
      "&.Mui-expanded": {
        margin: "0",
      },
    },
    "& .MuiAccordionSummary-expandIconWrapper": {
      color: "var(--chart-tick)",
      transition: "transform 0.2s ease-in-out",
      "&.Mui-expanded": {
        transform: "rotate(180deg)",
      },
    },
  }));

  const StyledAccordionDetails = styled(AccordionDetails)(() => ({
    "&": {
      padding: "16px",
      backgroundColor: "var(--field-bg)",
      border: "1px solid var(--field-border)",
      borderTop: "none",
      borderBottomLeftRadius: "8px",
      borderBottomRightRadius: "8px",
    },
  }));

  const CustomAccordion = StyledAccordion;
  const CustomAccordionSummary = StyledAccordionSummary;
  const CustomAccordionDetails = StyledAccordionDetails;

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="text-sm font-medium text-slate-500 flex items-center gap-2">
            <button
              onClick={() => window.history.back()}
              className=" text-slate-700 hover:text-brand-700 border border-slate-300 rounded-lg p-2"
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
                <p className="text-slate-500 text-sm mt-2">
                  Трёхгодичная программа подготовки специалистов
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Образование и сертификации */}
        <div className="grid md:grid-cols-2 gap-12 mb-12">
          <div className="border-t border-slate-300 pt-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
              <FiAward className="mr-3 text-brand-600" />
              Образование
            </h2>
            <div className="space-y-4">
              {mentor.education.map((edu, index) => (
                <div key={index} className="border-l-2 border-brand-600 pl-4">
                  <h4 className="font-semibold text-slate-900">{edu.degree}</h4>
                  <p className="text-slate-600 text-sm">
                    {edu.institution} • {edu.period}
                  </p>
                  <p className="text-slate-500 text-sm">{edu.grade}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-300 pt-8">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
              <FiCode className="mr-3 text-brand-600" />
              Сертификации
            </h2>
            <div className="space-y-3">
              {mentor.certifications.map((cert, index) => (
                <div key={index} className="flex items-center">
                  <FiCheckCircle className="text-brand-600 mr-3" size={16} />
                  <span className="text-slate-700">
                    {cert.name} ({cert.year})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Навыки */}
        {/* Навыки */}
        <div className="border-t border-slate-300 pt-8 mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
            <FiCode className="mr-3 text-brand-600" />
            Профессиональные навыки
          </h2>
          <div className="flex flex-wrap gap-3">
            {mentor.skills.map((skill, index) => {
              return (
                <span
                  key={index}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-800"
                >
                  {skill}
                </span>
              );
            })}
          </div>
        </div>

        {/* Трёхгодичная программа курса */}
        <div className="bg-white rounded-xl border border-slate-300 overflow-hidden mb-12">
          <div className="bg-brand-50 p-6 border-b border-slate-300">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Программа обучения (3 года)
            </h2>
            <p className="text-slate-600">
              Полная программа подготовки от основ до профессионального уровня
            </p>
          </div>

          <div className="p-6">
            <div className="grid lg:grid-cols-3 gap-8">
              {mentor.courseProgram.map((year, yearIndex) => (
                <div
                  key={yearIndex}
                  className="rounded-lg border border-slate-300 p-6"
                >
                  <div className="flex items-center mb-4">
                    <div
                      className="bg-ink text-white rounded-md w-8 h-8 flex items-center justify-center text-sm font-bold"
                    >
                      {year.year}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 ml-3">
                      {year.title}
                    </h3>
                  </div>
                  <p className="text-slate-600 text-sm mb-4">
                    {year.description}
                  </p>

                  {year.semesters.map((semester, semIndex) => (
                    <CustomAccordion key={semIndex}>
                      <CustomAccordionSummary
                        expandIcon={<ChevronDown size={18} />}
                        className="hover:!bg-brand-50"
                      >
                        <span className="font-medium text-slate-800">
                          {semester.name}
                        </span>
                      </CustomAccordionSummary>
                      <CustomAccordionDetails>
                        <ul className="space-y-2 text-slate-600">
                          {semester.topics.map((topic, topicIndex) => (
                            <li key={topicIndex} className="flex items-start">
                              <span className="text-brand-600 mr-2">
                                •
                              </span>
                              {topic}
                            </li>
                          ))}
                        </ul>
                      </CustomAccordionDetails>
                    </CustomAccordion>
                  ))}

                  <div
                    className="mt-4 pt-4 border-t border-slate-300"
                  >
                    <h4 className="font-semibold text-slate-900 mb-2">
                      {year.year === 3
                        ? "Финальные проекты:"
                        : "Итоговые проекты:"}
                    </h4>
                    <ul className="space-y-1">
                      {year.projects.map((project, projectIndex) => (
                        <li
                          key={projectIndex}
                          className="flex items-start text-slate-600 text-sm"
                        >
                          <span className="text-brand-600 mr-2">
                            •
                          </span>
                          {project}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Результаты обучения */}
        <div className="border-t border-slate-300 pt-8 mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center">
            <FiTarget className="mr-3 text-brand-600" />
            Результаты обучения
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {mentor.learningOutcomes.map((outcome, index) => (
              <div key={index} className="flex items-start">
                <div className="bg-brand-50 p-2 rounded-full mr-4 mt-1 flex-shrink-0">
                  <FiCheckCircle className="text-brand-600" size={16} />
                </div>
                <p className="text-slate-700">{outcome}</p>
              </div>
            ))}
          </div>
        </div>

        {/* График работы */}
        <div className="border-t border-slate-300 pt-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
            <FiCalendar className="mr-3 text-brand-600" />
            График работы и консультации
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-slate-900 mb-3">Лекции:</h4>
              <div className="space-y-2 text-slate-600">
                {mentor.schedule.lectures.map((lecture, index) => (
                  <p key={index}>{lecture}</p>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-3">
                Консультации:
              </h4>
              <div className="space-y-2 text-slate-600">
                {mentor.schedule.consultations.map((consultation, index) => (
                  <p key={index}>{consultation}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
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
