import { learningPaths } from "~entities/learning-path";
import { professionsData } from "~entities/profession/types";
import { techStacks } from "~entities/tech-stack";
import { mentors } from "~features/tandaMentor/model/data/mentorData";
import { professionData as salaries } from "~features/tandaSalaryInfo/model/data/salaryInfoData";

/**
 * Связь направлений с данными, которые уже есть в проекте.
 * Если для направления данных нет, блок просто не показывается.
 */
const LINKS: Record<
  string,
  {
    salary?: string;
    path?: string;
    tech?: string;
    forecast?: string;
    mentors?: string[];
  }
> = {
  "dir-pi": {
    salary: "Frontend разработчик",
    path: "Frontend-разработчик (2025)",
    tech: "Frontend разработчик",
    forecast: "frontend",
    mentors: ["kanybekov-m", "sartov-a"],
  },
  "dir-design": {
    salary: "UX/UI дизайнер",
    path: "UX/UI дизайнер (2025)",
    tech: "UX/UI дизайнер",
    forecast: "ux-ui",
    mentors: ["konurbaev-a"],
  },
  "dir-po": {
    salary: "Backend разработчик",
    path: "Backend-разработчик (2025)",
    tech: "Backend разработчик",
    forecast: "backend",
    mentors: ["karimov-e", "kadyrmyshev-a"],
  },
  "dir-asoiu": {
    salary: "Специалист по базам данных",
    tech: "Базы данных",
    forecast: "database",
    mentors: ["asanov-k"],
  },
  "dir-to": { path: "DevOps/SRE (2025)" },
  "dir-mgmt": {
    salary: "Продуктовый менеджер",
    tech: "Продуктовый менеджер",
    forecast: "product-manager",
  },
};

/** Только настоящие статьи: в старых данных часть ссылок — заглушки example.com */
const isRealLink = (url?: string) => Boolean(url) && !/example\.com/.test(url!);

export const maxSalary = Math.max(...salaries.map((s) => s.salaryPro));

/** Цвет карточки, инструменты и места работы направления */
const META: Record<string, { color: string; tools: string[]; places: string[] }> = {
  "dir-pi": {
    color: "#0c7d70",
    tools: ["HTML и CSS", "JavaScript", "React", "Git"],
    places: ["IT-компании", "Веб-студии", "Фриланс"],
  },
  "dir-design": {
    color: "#6d42c1",
    tools: ["Figma", "Photoshop", "Illustrator", "After Effects"],
    places: ["Дизайн-студии", "Рекламные агентства", "Фриланс"],
  },
  "dir-po": {
    color: "#2456c9",
    tools: ["Python", "PHP", "PostgreSQL", "Docker"],
    places: ["IT-компании", "Банки", "Госучреждения"],
  },
  "dir-to": {
    color: "#b4501a",
    tools: ["Windows Server", "Linux", "Cisco", "Сетевое оборудование"],
    places: ["Провайдеры", "Сервисные центры", "IT-отделы компаний"],
  },
  "dir-asoiu": {
    color: "#0e6d87",
    tools: ["SQL", "PostgreSQL", "Excel", "Python"],
    places: ["Банки", "Заводы и предприятия", "IT-компании"],
  },
  "dir-mgmt": {
    color: "#a82e58",
    tools: ["Jira", "Trello", "Notion", "Excel"],
    places: ["IT-компании", "Торговые компании", "Свой бизнес"],
  },
  "dir-econ": {
    color: "#80610a",
    tools: ["1С:Бухгалтерия", "Excel", "Налоговые онлайн-сервисы"],
    places: ["Бухгалтерии компаний", "Аудиторские фирмы", "Госучреждения"],
  },
  "dir-bank": {
    color: "#2d6a33",
    tools: ["Банковские программы", "Excel", "1С"],
    places: ["Банки", "Микрофинансовые компании", "Страховые компании"],
  },
};

export const getDirectionMeta = (directionId: string) =>
  META[directionId] ?? { color: "#0c7d70", tools: [], places: [] };

export const getDirectionInfo = (directionId: string) => {
  const link = LINKS[directionId] ?? {};
  const salary = salaries.find((s) => s.title === link.salary);
  const path = learningPaths.find((p) => p.profession === link.path);
  const tech = techStacks.find((t) => t.profession === link.tech);
  const forecast = professionsData.find((p) => p.id === link.forecast);
  const people = mentors.filter((m) => link.mentors?.includes(m.id));

  const articles = [
    ...(salary && isRealLink(salary.link)
      ? [{ name: `Статья: ${salary.title}`, url: salary.link }]
      : []),
    ...(path?.steps.flatMap((s) => s.resources ?? []) ?? []),
  ]
    .filter((a, i, all) => all.findIndex((b) => b.url === a.url) === i)
    .slice(0, 8);

  return { salary, path, tech, forecast, mentors: people, articles };
};
