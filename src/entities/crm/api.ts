/**
 * Преподаватели и заявки.
 * Если заданы VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY — общая база Supabase
 * (см. SUPABASE.md). Иначе всё хранится только в этом браузере, для проверки.
 */
import type { OrgId } from "~entities/tanda-config";
import { hasCard } from "./types";
import type { Application, NewApplication, Teacher, TeacherProfile } from "./types";

const URL_BASE = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const isRemote = Boolean(URL_BASE && ANON_KEY);

// ---------- Вход администратора (только для общей базы) ----------

interface Session {
  access: string;
  refresh: string;
  expiresAt: number;
}

const SESSION_KEY = "tanda_crm_session";

const readSession = (): Session | null => {
  try {
    return JSON.parse(
      sessionStorage.getItem(SESSION_KEY) ||
        localStorage.getItem(SESSION_KEY) ||
        "null",
    );
  } catch {
    return null;
  }
};

const writeSession = (
  data: { access_token: string; refresh_token: string; expires_in: number },
  remember: boolean,
) => {
  const session: Session = {
    access: data.access_token,
    refresh: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  signOut();
  (remember ? localStorage : sessionStorage).setItem(
    SESSION_KEY,
    JSON.stringify(session),
  );
};

export const hasSession = () => Boolean(readSession());

export function signOut() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
}

const authRequest = (grant: string, body: unknown) =>
  fetch(`${URL_BASE}/auth/v1/token?grant_type=${grant}`, {
    method: "POST",
    headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const accessToken = async (): Promise<string | null> => {
  const session = readSession();
  if (!session) return null;
  if (session.expiresAt - 60_000 > Date.now()) return session.access;
  const remember = Boolean(localStorage.getItem(SESSION_KEY));
  const res = await authRequest("refresh_token", {
    refresh_token: session.refresh,
  });
  if (!res.ok) {
    signOut();
    return null;
  }
  const data = await res.json();
  writeSession(data, remember);
  return data.access_token;
};

// ---------- Запросы к базе ----------

const request = async (
  path: string,
  init: RequestInit = {},
  asAdmin = false,
) => {
  const headers: Record<string, string> = {
    apikey: ANON_KEY,
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  if (asAdmin) {
    const token = await accessToken();
    if (!token) throw new Error("Войдите в админку заново");
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, { ...init, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message || `Ошибка базы: ${res.status}`);
  }
  return res;
};

export const signIn = async (
  email: string,
  password: string,
  remember: boolean,
) => {
  const res = await authRequest("password", { email, password });
  if (!res.ok) throw new Error("Неверная почта или пароль");
  writeSession(await res.json(), remember);
  const allowed = await request(
    "rpc/is_admin",
    { method: "POST", body: "{}" },
    true,
  ).then((r) => r.json());
  if (allowed !== true) {
    signOut();
    throw new Error("У этой учётной записи нет доступа к админке");
  }
};

/** Все строки таблицы: база отдаёт не больше 1000 за раз */
const readAll = async <T>(query: string, asAdmin: boolean): Promise<T[]> => {
  const rows: T[] = [];
  for (;;) {
    const page: T[] = await request(
      `${query}&limit=1000&offset=${rows.length}`,
      {},
      asAdmin,
    ).then((r) => r.json());
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
};

// ---------- Хранение в браузере, пока база не подключена ----------

const LOCAL_TEACHERS = "tanda_crm_teachers";
const LOCAL_APPLICATIONS = "tanda_crm_applications";

const readLocal = <T>(key: string): T[] => {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
};
const writeLocal = (key: string, rows: unknown[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(rows));
  } catch {
    throw new Error("В браузере закончилось место. Уберите часть фото или подключите общую базу.");
  }
};

// ---------- Преподаватели ----------

interface TeacherRow {
  id: string;
  name: string;
  direction_id: string;
  active: boolean;
  org: OrgId;
  profile?: TeacherProfile;
}

const toTeacher = (r: TeacherRow): Teacher => ({
  id: r.id,
  name: r.name,
  directionId: r.direction_id,
  active: r.active,
  org: r.org ?? "comtehno",
  profile: r.profile,
});

/** Карточки весят много из-за фото, поэтому в форму ученика они не загружаются */
const teachersQuery = (withProfile: boolean) =>
  `teachers?select=id,name,direction_id,active,org${withProfile ? ",profile" : ""}&order=name,id`;

/** Ученику видны только действующие преподаватели, админу — все */
export const listTeachers = async (
  asAdmin = false,
  org?: OrgId,
  withProfile = asAdmin,
): Promise<Teacher[]> => {
  if (!isRemote) {
    const all = readLocal<Teacher>(LOCAL_TEACHERS).map((t) => ({
      ...t,
      org: t.org ?? ("comtehno" as OrgId),
    }));
    return all
      .filter((t) => (asAdmin || t.active) && (!org || t.org === org))
      .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }
  const filter = `${asAdmin ? "" : "&active=is.true"}${org ? `&org=eq.${org}` : ""}`;
  const rows = await readAll<TeacherRow>(
    `${teachersQuery(withProfile)}${filter}`,
    asAdmin,
  );
  return rows.map(toTeacher);
};

/** Действующие преподаватели с заполненной карточкой */
export const listTeacherCards = async (): Promise<Teacher[]> =>
  (await listTeachers(false, undefined, true)).filter(hasCard);

/** Возвращает id новой записи */
export const addTeacher = async (
  name: string,
  directionId: string,
  org: OrgId,
  profile: TeacherProfile = {},
): Promise<string> => {
  if (!isRemote) {
    const id = crypto.randomUUID();
    writeLocal(LOCAL_TEACHERS, [
      ...readLocal<Teacher>(LOCAL_TEACHERS),
      { id, name, directionId, active: true, org, profile },
    ]);
    return id;
  }
  const [row] = await request(
    "teachers?select=id",
    {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ name, direction_id: directionId, org, profile }),
    },
    true,
  ).then((r) => r.json());
  return row.id;
};

export const updateTeacher = async (
  id: string,
  patch: Partial<Pick<Teacher, "name" | "directionId" | "active" | "profile">>,
) => {
  if (!isRemote) {
    writeLocal(
      LOCAL_TEACHERS,
      readLocal<Teacher>(LOCAL_TEACHERS).map((t) =>
        t.id === id ? { ...t, ...patch } : t,
      ),
    );
    return;
  }
  await request(
    `teachers?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        name: patch.name,
        direction_id: patch.directionId,
        active: patch.active,
        profile: patch.profile,
      }),
    },
    true,
  );
};

// ---------- Заявки учеников ----------

interface ApplicationRow {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  school: string;
  teacher_id: string | null;
  direction_id: string;
  match_percent: number;
  org: OrgId;
  top_skills: string[] | null;
}

export const createApplication = async (data: NewApplication) => {
  if (!isRemote) {
    writeLocal(LOCAL_APPLICATIONS, [
      {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      },
      ...readLocal<Application>(LOCAL_APPLICATIONS),
    ]);
    return;
  }
  await request("applications", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      name: data.name,
      phone: data.phone,
      school: data.school,
      teacher_id: data.teacherId,
      direction_id: data.directionId,
      match_percent: data.matchPercent,
      org: data.org,
      top_skills: data.topSkills,
    }),
  });
};

export const listApplications = async (org?: OrgId): Promise<Application[]> => {
  if (!isRemote) {
    return readLocal<Application>(LOCAL_APPLICATIONS)
      .map((a) => ({
        ...a,
        org: a.org ?? ("comtehno" as OrgId),
        topSkills: a.topSkills ?? [],
      }))
      .filter((a) => !org || a.org === org);
  }
  const rows = await readAll<ApplicationRow>(
    `applications?select=*&order=created_at.desc,id${org ? `&org=eq.${org}` : ""}`,
    true,
  );
  return rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    name: r.name,
    phone: r.phone,
    school: r.school,
    teacherId: r.teacher_id,
    directionId: r.direction_id,
    matchPercent: r.match_percent,
    org: r.org ?? "comtehno",
    topSkills: r.top_skills ?? [],
  }));
};

export const deleteApplication = async (id: string) => {
  if (!isRemote) {
    writeLocal(
      LOCAL_APPLICATIONS,
      readLocal<Application>(LOCAL_APPLICATIONS).filter((a) => a.id !== id),
    );
    return;
  }
  await request(
    `applications?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE" },
    true,
  );
};
