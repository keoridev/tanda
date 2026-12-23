import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import {
  createApplication,

  listTeachers,
  readTeacherLink,
  rememberTeacher,
  Teacher,
} from "~entities/crm";
import { useSubmitTrainingApplication } from "~entities/tanda";
import {
  calculateFacultyMatches,
  calculateSkillLevels,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { formatPhone, normalizePhone } from "~shared/lib/phone";
import { Logo } from "~shared/ui/logo";
import { CountUp, Meter } from "~shared/ui/motion";
import { ThemeToggle } from "~shared/ui/theme-toggle";

interface AuthFormProps {
  testResults?: Record<string, number> | null;
}

/** Значение списка для учеников, у которых не было мастер-класса */
const NO_TEACHER = "none";

const inputCls =
  "h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/25";

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-800">
      {label}
    </span>
    {children}
  </label>
);

export const AuthForm = ({ testResults }: AuthFormProps) => {
  const navigate = useNavigate();
  const faculties = useTandaConfigStore((s) => s.faculties);
  const skills = useTandaConfigStore((s) => s.skills);
  const questions = useTandaConfigStore((s) => s.questions);
  const { mutateAsync: sendToUniversity } = useSubmitTrainingApplication();

  const [link] = useState(readTeacherLink);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [school, setSchool] = useState(link?.school ?? "");
  const [teacherId, setTeacherId] = useState("");
  const [teachers, setTeachers] = useState<Teacher[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const [sendFailed, setSendFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [editPlace, setEditPlace] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

  // Всё известно по ссылке преподавателя: показываем одной строкой
  const linkTeacher = teachers?.find((t) => t.id === link?.teacherId);
  const placeKnown = Boolean(linkTeacher && link?.school) && !editPlace;

  const org = useTandaConfigStore((s) => s.org);

  /** Три самых сильных навыка ученика */
  const topSkillNames = () => {
    const levels = calculateSkillLevels(skills, questions, testResults);
    return skills
      .filter((s) => levels[s.id] > 0)
      .sort((a, b) => levels[b.id] - levels[a.id])
      .slice(0, 3)
      .map((s) => s.name);
  };

  const preview = testResults
    ? calculateFacultyMatches(faculties, skills, questions, testResults).slice(0, 4)
    : [];

  const loadTeachers = useCallback(async () => {
    setLoadFailed(false);
    try {
      const list = await listTeachers(false, org);
      setTeachers(list);
      if (list.some((t) => t.id === link?.teacherId)) {
        setTeacherId((current) => current || link!.teacherId);
      }
    } catch (err) {
      console.error(err);
      setLoadFailed(true);
    }
  }, [link, org]);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const fullPhone = normalizePhone(phone);
    const problem = !testResults
      ? "Сначала пройдите тест."
      : name.trim().length < 2
        ? "Напишите имя."
        : !fullPhone
          ? "Проверьте номер телефона. Например: 0700 123 456."
          : !school.trim()
            ? "Напишите школу."
            : !teacherId
              ? "Выберите, кто проводил мастер-класс."
              : "";
    setError(problem);
    if (problem || !fullPhone) return;

    const best = calculateFacultyMatches(
      faculties,
      skills,
      questions,
      testResults,
    )[0];
    const teacher = teachers?.find((t) => t.id === teacherId);

    setSending(true);
    setSendFailed(false);
    try {
      await createApplication({
        name: name.trim(),
        phone: fullPhone,
        school: school.trim(),
        teacherId: teacher?.id ?? null,
        directionId: best?.faculty.id ?? "",
        matchPercent: Math.round(best?.matchPercent ?? 0),
        org,
        topSkills: topSkillNames(),
      });
    } catch (err) {
      console.error(err);
      setSendFailed(true);
      setSending(false);
      setError("Не отправилось. Проверьте интернет и нажмите ещё раз.");
      return;
    }

    // Прежний сервер заявок университета принимает только заявки с email.
    if (email.trim()) {
      sendToUniversity({
        fullName: name.trim(),
        email: email.trim(),
        phone: fullPhone,
        comment: `Школа: ${school.trim()}; преподаватель: ${teacher?.name ?? "без мастер-класса"}; направление: ${best?.faculty.name ?? "-"}`,
      }).catch((err) =>
        console.warn("Сервер заявок университета недоступен", err),
      );
    }

    rememberTeacher({ teacherId, school: school.trim() });
    navigate("/result", { viewTransition: true });
  };

  return (
    <div className="relative grid min-h-[100dvh] grid-rows-[auto_1fr] bg-surface md:grid-cols-2 md:grid-rows-1">
      <ThemeToggle className="absolute right-3 top-3 z-10 max-md:text-white max-md:hover:bg-white/15 sm:right-6 sm:top-5" />
      <div className="flex flex-col gap-4 bg-ink px-4 py-5 text-white sm:gap-10 sm:p-10 lg:p-16">
        <Link to="/" viewTransition aria-label="TANDA, на главную">
          <Logo light />
        </Link>
        <div>
          <h1 className="font-display text-3xl font-extrabold leading-none tracking-tight sm:text-6xl">
            Результат готов
          </h1>
          <p className="mt-3 max-w-md text-brand-100 sm:mt-5 sm:text-lg">
            Напишите, кто вы, и он откроется. Имя и телефон получат сотрудники Comtehno или МУИТ.
          </p>
        </div>
        {preview.length > 0 && (
          <div aria-hidden="true" className="mt-auto hidden md:block">
            <p className="mb-5 text-brand-100">Ваши четыре лучших направления</p>
            <ul className="space-y-4">
              {preview.map((m, i) => (
                <li key={m.faculty.id} className="grid grid-cols-[1fr_4rem] items-center gap-4">
                  <Meter
                    value={m.matchPercent}
                    delay={0.2 + i * 0.1}
                    track="bg-white/15"
                    fill={i === 0 ? "bg-sun-400" : "bg-brand-400"}
                    className="h-4"
                  />
                  <span className="text-right font-display text-xl font-bold">
                    <CountUp value={m.matchPercent} suffix="%" />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="flex px-4 py-7 md:items-center pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Имя и фамилия">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            autoFocus
            enterKeyHint="next"
            maxLength={100}
            className={inputCls}
          />
        </Field>
        <Field label="Телефон">
          <input
            type="tel"
            name="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => {
              const full = normalizePhone(phone);
              if (full) setPhone(formatPhone(full));
            }}
            autoComplete="tel"
            inputMode="tel"
            enterKeyHint="next"
            maxLength={25}
            placeholder="0700 123 456"
            className={inputCls}
          />
        </Field>
        {placeKnown ? (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-brand-50 px-3 py-3 text-sm">
            <span className="min-w-0 text-gray-800">
              <b>{linkTeacher?.name}</b>, {school}
            </span>
            <button
              type="button"
              onClick={() => setEditPlace(true)}
              className="shrink-0 cursor-pointer text-brand-700 underline"
            >
              Изменить
            </button>
          </div>
        ) : (
          <>
        <Field label="Школа">
          <input
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            maxLength={100}
            placeholder="Например: школа №5"
            className={inputCls}
          />
        </Field>
        <Field label="Кто проводил мастер-класс">
          <div className="relative">
          <select
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            disabled={!teachers}
            className={`${inputCls} cursor-pointer appearance-none pr-10`}
          >
            <option value="">
              {teachers ? "Выберите из списка" : "Загрузка..."}
            </option>
            {teachers?.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
            <option value={NO_TEACHER}>Не было мастер-класса</option>
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>
        </Field>
        {loadFailed && (
          <p className="text-sm text-rose-600">
            Список не загрузился.{" "}
            <button
              type="button"
              onClick={loadTeachers}
              className="cursor-pointer underline"
            >
              Повторить
            </button>
          </p>
        )}
          </>
        )}
        {showEmail ? (
          <Field label="Email (необязательно)">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
              maxLength={100}
              className={inputCls}
            />
          </Field>
        ) : (
          <button
            type="button"
            onClick={() => setShowEmail(true)}
            className="cursor-pointer text-sm text-slate-600 underline"
          >
            Добавить email (необязательно)
          </button>
        )}

        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className="w-full cursor-pointer rounded-full bg-brand-600 py-3.5 font-display text-lg font-bold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {sending ? "Отправляю..." : "Показать результат"}
        </button>
        {(sendFailed || loadFailed) && (
          <Link
            to="/result"
            className="block text-center text-sm text-gray-500 underline"
          >
            Посмотреть результат без отправки
          </Link>
        )}
        {!testResults && (
          <Link
            to="/test"
            className="block text-center text-sm text-brand-600 underline"
          >
            Пройти тест
          </Link>
        )}
      </form>
        </div>
      </div>
    </div>
  );
};
