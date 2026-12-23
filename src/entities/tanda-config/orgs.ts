/** Две системы: колледж Comtehno и университет МУИТ. У каждой свои преподаватели, направления и вопросы. */
export type OrgId = "comtehno" | "muit";

export interface OrgInfo {
  id: OrgId;
  name: string;
  kind: string;
  hint: string;
}

export const ORGS: OrgInfo[] = [
  {
    id: "comtehno",
    name: "Comtehno",
    kind: "Колледж",
    hint: "Поступление после 9 или 11 класса",
  },
  {
    id: "muit",
    name: "МУИТ",
    kind: "Университет",
    hint: "Поступление после 11 класса",
  },
];

export const orgName = (id: OrgId) => ORGS.find((o) => o.id === id)?.name ?? id;
export const isOrgId = (v: unknown): v is OrgId =>
  v === "comtehno" || v === "muit";

const KEY = "tanda_org";

/** Система, которую выбрал ученик (по ссылке учителя или на первом экране) */
export const readStudentOrg = (): OrgId | null => {
  const v = sessionStorage.getItem(KEY);
  return isOrgId(v) ? v : null;
};
export const saveStudentOrg = (org: OrgId) => sessionStorage.setItem(KEY, org);
export const clearStudentOrg = () => sessionStorage.removeItem(KEY);

const RESULT_KEY = "quizResultsOrg";

/** Система, для которой пройден сохранённый тест: результат считается только по ней */
export const readResultOrg = (): OrgId | null => {
  const v = localStorage.getItem(RESULT_KEY);
  return isOrgId(v) ? v : null;
};
export const saveResultOrg = (org: OrgId) => localStorage.setItem(RESULT_KEY, org);
