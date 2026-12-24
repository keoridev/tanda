import { ChevronDown } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useIsFetching } from "@tanstack/react-query";
import { useTandaConfigStore } from "~entities/tanda-config";
import { TeacherPhoto, useTeacherCards } from "~features/tandaMentor";
import { pathKeys } from "~shared/lib/react-router";

/** Сворачиваемый раздел; пустой не показываем */
const Fold = ({ title, items = [] }: { title: string; items?: string[] }) =>
  items.length > 0 && (
    <details className="box-sm group bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
        <h2 className="font-bold text-slate-900">{title}</h2>
        <ChevronDown
          aria-hidden="true"
          className="ml-auto h-6 w-6 shrink-0 text-slate-900 transition-transform group-open:rotate-180"
        />
      </summary>
      <ul className="list-disc space-y-2 px-4 pb-5 pl-9 pt-1 leading-relaxed text-slate-700">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </details>
  );

export const MentorDetailPage = ({ mentorId }: { mentorId?: string }) => {
  const navigate = useNavigate();
  const org = useTandaConfigStore((s) => s.org);
  const teachers = useTeacherCards(org);
  const loading = useIsFetching({ queryKey: ["teacher-cards"] }) > 0;
  const index = teachers.findIndex(
    (t) => t.id === mentorId || t.profile?.legacyId === mentorId,
  );
  const teacher = teachers[index];

  if (!teacher) {
    if (loading) return <p className="px-4 py-16 text-center text-slate-600">Загрузка...</p>;
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:py-20">
        <div className="box bg-coral p-6 text-night sm:p-10">
          <h1 className="font-display text-2xl font-bold sm:text-4xl">Преподаватель не найден</h1>
          <p className="mt-3 font-medium">Возможно, его страницу убрали.</p>
          <Link to="/" className="pop mt-6 inline-flex h-13 items-center bg-lemon px-7 font-bold">
            На главную
          </Link>
        </div>
      </div>
    );
  }

  const profile = teacher.profile ?? {};
  const job = [profile.position, profile.experience && `опыт ${profile.experience}`]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
        className="pop mb-6 h-11 cursor-pointer bg-white px-5 font-bold text-slate-900"
      >
        Назад
      </button>

      <header className="box mb-10 grid gap-5 bg-lilac p-5 text-night sm:grid-cols-[14rem_1fr] sm:gap-8 sm:p-8">
        <TeacherPhoto
          teacher={teacher}
          className="aspect-square w-full max-w-56 rounded-2xl border-[3px] text-5xl"
        />
        <div className="min-w-0 self-center [overflow-wrap:anywhere]">
          <h1 className="font-display text-2xl font-bold leading-tight sm:text-4xl">{teacher.name}</h1>
          {profile.subject && <p className="mt-3 text-lg font-bold">Ведёт: {profile.subject}</p>}
          {job && <p className="mt-1 font-medium first-letter:uppercase">{job}</p>}
          {profile.bio && (
            <p className="mt-4 max-w-2xl whitespace-pre-line leading-relaxed">{profile.bio}</p>
          )}
        </div>
      </header>

      {profile.outcomes && profile.outcomes.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 font-display text-xl font-bold text-slate-900 sm:text-2xl">Чему научит</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {profile.outcomes.map((outcome, i) => (
              <li key={i} className="box-sm bg-mint p-4 font-medium text-night">
                {outcome}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="space-y-4">
        <Fold title="Программа" items={profile.program} />
        <Fold title="Расписание и консультации" items={profile.schedule} />
        <Fold title="Образование" items={profile.education} />
      </div>

      {teachers.length > 1 && (
        <nav
          aria-label="Другие преподаватели"
          className="mt-10 flex flex-col justify-between gap-4 sm:flex-row"
        >
          {[teachers[index - 1], teachers[index + 1]].map(
            (t, i) =>
              t && (
                <Link
                  key={t.id}
                  to={pathKeys.mentors.byId(t.id)}
                  className={`box-sm bg-white px-5 py-3 text-slate-600 ${i ? "sm:ml-auto sm:text-right" : ""}`}
                >
                  {i ? "Следующий" : "Предыдущий"}
                  <span className="block font-semibold text-slate-900 underline underline-offset-4">
                    {t.name}
                  </span>
                </Link>
              ),
          )}
        </nav>
      )}
    </div>
  );
};
