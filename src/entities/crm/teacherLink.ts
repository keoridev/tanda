import { isOrgId, saveStudentOrg, type OrgId } from "~entities/tanda-config";

/** Личная ссылка преподавателя: /?t=<id>&s=<школа>&o=<comtehno|muit> */
const KEY = "tanda_teacher_link";

export interface TeacherLink {
  teacherId: string;
  school: string;
}

/** Вызывается при открытии сайта, пока адрес ещё не сменился */
export const captureTeacherLink = () => {
  const params = new URLSearchParams(window.location.search);
  const org = params.get("o");
  if (isOrgId(org)) saveStudentOrg(org);
  const teacherId = params.get("t");
  if (!teacherId) return;
  const link: TeacherLink = {
    teacherId,
    school: (params.get("s") || "").slice(0, 100),
  };
  sessionStorage.setItem(KEY, JSON.stringify(link));
};

export const rememberTeacher = (link: TeacherLink) =>
  sessionStorage.setItem(KEY, JSON.stringify(link));

export const readTeacherLink = (): TeacherLink | null => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
};

export const buildTeacherLink = (teacherId: string, school: string, org: OrgId) => {
  const url = new URL(import.meta.env.BASE_URL, window.location.origin);
  url.searchParams.set("t", teacherId);
  url.searchParams.set("o", org);
  if (school.trim()) url.searchParams.set("s", school.trim());
  return url.toString();
};
