import type { OrgId } from "~entities/tanda-config";

/** Запись резюме: место работы, учёба или проект */
export interface ResumeEntry {
  title: string;
  place?: string;
  years?: string;
  text?: string;
  link?: string;
}

/** Раньше образование хранилось простыми строками: читаем и такие */
export const toEntries = (list?: (ResumeEntry | string)[]): ResumeEntry[] =>
  (list ?? []).map((e) => (typeof e === "string" ? { title: e } : e));

/** Карточка преподавателя, которую видит ученик. Все поля заполняются в админке */
export interface TeacherProfile {
  /** Сжатое фото (data:image/jpeg) или путь к файлу сайта */
  photo?: string;
  subject?: string;
  position?: string;
  experience?: string;
  bio?: string;
  outcomes?: string[];
  program?: string[];
  skills?: string[];
  graduates?: string;
  jobs?: ResumeEntry[];
  projects?: ResumeEntry[];
  education?: (ResumeEntry | string)[];
  schedule?: string[];
  /** Перенесён из старых данных сайта: старая ссылка на страницу продолжает работать */
  legacyId?: string;
}

export interface Teacher {
  id: string;
  name: string;
  directionId: string;
  active: boolean;
  org: OrgId;
  /** Приходит только из listTeachers для админа и listTeacherCards */
  profile?: TeacherProfile;
}

/** Есть что показать ученику, кроме имени */
export const hasCard = ({ profile }: Teacher) =>
  Boolean(profile && (profile.photo || profile.subject || profile.bio));

export interface NewApplication {
  name: string;
  phone: string;
  school: string;
  /** null — ученик не был на мастер-классе */
  teacherId: string | null;
  /** Направление, которое показал тест */
  directionId: string;
  matchPercent: number;
  org: OrgId;
  /** Сильные стороны ученика, по убыванию */
  topSkills: string[];
}

export interface Application extends NewApplication {
  id: string;
  createdAt: string;
}
