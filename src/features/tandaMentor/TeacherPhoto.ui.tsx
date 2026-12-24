import type { Teacher } from "~entities/crm";

/** Фото преподавателя, а если его нет, то инициалы */
export const TeacherPhoto = ({
  teacher,
  className = "",
}: {
  teacher: Pick<Teacher, "name" | "profile">;
  className?: string;
}) =>
  teacher.profile?.photo ? (
    <img
      src={teacher.profile.photo}
      alt=""
      loading="lazy"
      className={`shrink-0 border-night object-cover ${className}`}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center border-night bg-lemon font-display font-bold text-night ${className}`}
    >
      {teacher.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("")}
    </span>
  );
