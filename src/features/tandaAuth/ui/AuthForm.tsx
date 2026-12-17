import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { ChevronDown, Lock, Phone, School, UserRound, Users } from "lucide-react";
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
  normalizeSkillScoresMap,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { Logo } from "~shared/ui/logo";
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
  icon: Icon,
  children,
}: {
  label: string;
  icon?: React.ElementType;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-800">
      {Icon && <Icon aria-hidden="true" className="h-4 w-4 text-brand-600" />}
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
    const { byName } = normalizeSkillScoresMap(skills, testResults ?? null);
    return Object.entries(byName)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);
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

    const phoneDigits = phone.replace(/\D/g, "");
    const problem = !testResults
      ? "Сначала пройдите тест."
      : name.trim().length < 2
        ? "Напишите имя."
        : phoneDigits.length < 11
          ? "Напишите номер телефона полностью."
          : !school.trim()
            ? "Напишите школу."
            : !teacherId
              ? "Выберите, кто проводил мастер-класс."
              : "";
    setError(problem);
    if (problem) return;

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
        phone: `+${phoneDigits}`,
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
        phone: `+${phoneDigits}`,
        comment: `Школа: ${school.trim()}; преподаватель: ${teacher?.name ?? "без мастер-класса"}; направление: ${best?.faculty.name ?? "-"}`,
      }).catch((err) =>
        console.warn("Сервер заявок университета недоступен", err),
      );
    }

    rememberTeacher({ teacherId, school: school.trim() });
    navigate("/result");
  };

  return (
    <div className="relative min-h-[100dvh] bg-surface px-3 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:py-10">
      <ThemeToggle className="absolute right-3 top-3 z-10 sm:right-6 sm:top-5" />
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-xl border border-slate-300 bg-white md:grid-cols-2">
        <div className="flex flex-col gap-3 bg-ink px-5 py-4 text-white sm:gap-6 sm:p-10">
          <Link to="/" aria-label="TANDA, на главную">
            <Logo light />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-4xl">
              Ваш <span className="text-sun-400">выбор</span> уже виден
            </h1>
            <p className="mt-2 text-sm text-brand-100 sm:mt-3 sm:text-base">
              Напишите <b className="text-white">имя и телефон</b>, чтобы открыть его. Их получат сотрудники
              университета.
            </p>
          </div>
          {preview.length === 0 && (
            <ul className="mt-auto hidden space-y-3 border-t border-white/15 pt-6 text-brand-100 md:block">
              <li>Процент совпадения с каждым направлением</li>
              <li>Ваши сильные стороны</li>
              <li>Профессии, зарплаты и программа обучения</li>
            </ul>
          )}
          {preview.length > 0 && (
            <div aria-hidden="true" className="mt-auto hidden rounded-2xl bg-white/5 p-5 md:block">
              <p className="mb-4 flex items-center gap-2 text-sm text-brand-200">
                <Lock className="h-4 w-4" />
                Названия направлений откроются после отправки
              </p>
              <ul className="space-y-3">
                {preview.map((m, i) => (
                  <li key={m.faculty.id} className="flex items-center gap-3">
                    <span className="h-3 flex-1 rounded-full bg-white/10">
                      <span
                        className={`block h-full origin-left rounded-full motion-safe:animate-[grow_.9s_ease-out] ${i === 0 ? "bg-sun-400" : "bg-brand-400"}`}
                        style={{ width: `${m.matchPercent}%` }}
                      />
                    </span>
                    <span className="w-10 text-right font-display font-bold tabular-nums">
                      {m.matchPercent}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="p-6 sm:p-10">

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Имя и фамилия" icon={UserRound}>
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
        <Field label="Телефон" icon={Phone}>
          <PhoneInput
            country="kg"
            value={phone}
            onChange={setPhone}
            inputProps={{
              name: "phone",
              autoComplete: "tel",
              inputMode: "tel",
              enterKeyHint: "go",
            }}
            inputStyle={{
              width: "100%",
              height: "48px",
              borderRadius: 8,
              border: "1px solid var(--field-border)",
              background: "var(--field-bg)",
              color: "inherit",
              fontSize: 16,
            }}
            buttonStyle={{
              border: "1px solid var(--field-border)",
              borderRight: "none",
              borderRadius: "8px 0 0 8px",
              background: "var(--field-bg-soft)",
            }}
            countryCodeEditable={false}
            onEnterKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) =>
              e.currentTarget.form?.requestSubmit()
            }
          />
        </Field>
        {placeKnown ? (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-brand-50 px-3 py-3 text-sm">
            <span className="min-w-0 text-gray-800">
              <b>{linkTeacher?.name}</b> · {school}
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
        <Field label="Школа" icon={School}>
          <input
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            maxLength={100}
            placeholder="Например: школа №5"
            className={inputCls}
          />
        </Field>
        <Field label="Кто проводил мастер-класс" icon={Users}>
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
          className="w-full cursor-pointer rounded-lg bg-brand-600 py-3.5 font-display text-lg font-bold text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:opacity-60"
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
