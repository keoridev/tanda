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
const META: Record<string, { color: string; tools: string[]; places: string[]; does?: string[]; portfolio?: string }> = {
  "dir-pi": {
    color: "#0c7d70",
    tools: ["HTML и CSS", "JavaScript", "React", "Git"],
    places: ["IT-компании", "Веб-студии", "Фриланс"],
    does: ["Верстать сайты, которые работают на телефоне и на компьютере", "Писать код кнопок, форм и анимаций на JavaScript и React", "Искать, почему страница сломалась, и чинить её"],
    portfolio: "Свой сайт или интернет-магазин",
  },
  "dir-design": {
    color: "#6d42c1",
    tools: ["Figma", "Photoshop", "Illustrator", "After Effects"],
    places: ["Дизайн-студии", "Рекламные агентства", "Фриланс"],
    does: ["Рисовать экраны приложений и сайтов в Figma", "Делать логотипы, баннеры и обложки", "Монтировать видео и простую анимацию"],
    portfolio: "Портфолио из 3–5 экранов приложения и фирменный стиль",
  },
  "dir-po": {
    color: "#2456c9",
    tools: ["Python", "PHP", "PostgreSQL", "Docker"],
    places: ["IT-компании", "Банки", "Госучреждения"],
    does: ["Писать программы: что происходит после нажатия кнопки", "Сохранять данные в базу и доставать их оттуда", "Проверять, что всё работает, и запускать на сервере"],
    portfolio: "Рабочее приложение с базой данных",
  },
  "dir-to": {
    color: "#b4501a",
    tools: ["Windows Server", "Linux", "Cisco", "Сетевое оборудование"],
    places: ["Провайдеры", "Сервисные центры", "IT-отделы компаний"],
    does: ["Собирать и чинить компьютеры", "Настраивать Wi-Fi, роутеры и интернет в офисе", "Ставить программы на серверы и рабочие места"],
    portfolio: "Настроенная офисная сеть и сервер",
  },
  "dir-asoiu": {
    color: "#0e6d87",
    tools: ["SQL", "PostgreSQL", "Excel", "Python"],
    places: ["Банки", "Заводы и предприятия", "IT-компании"],
    does: ["Заменять ручные таблицы и бумаги программами", "Вести базы данных предприятия: учёт и отчёты", "Соединять оборудование и программы между собой"],
    portfolio: "Система учёта с отчётами",
  },
  "dir-mgmt": {
    color: "#a82e58",
    tools: ["Jira", "Trello", "Notion", "Excel"],
    places: ["IT-компании", "Торговые компании", "Свой бизнес"],
    does: ["Решать, кто что делает и к какому сроку", "Считать бюджет проекта и заранее видеть риски", "Узнавать у клиентов, что им нужно, и договариваться"],
    portfolio: "План реального проекта с бюджетом и сроками",
  },
  "dir-econ": {
    color: "#80610a",
    tools: ["1С:Бухгалтерия", "Excel", "Налоговые онлайн-сервисы"],
    places: ["Бухгалтерии компаний", "Аудиторские фирмы", "Госучреждения"],
    does: ["Вести доходы, расходы и документы компании в 1С", "Считать налоги и сдавать отчёты в налоговую", "Искать, где компания теряет деньги"],
    portfolio: "Финансовый отчёт условной компании",
  },
  "dir-bank": {
    color: "#2d6a33",
    tools: ["Банковские программы", "Excel", "1С"],
    places: ["Банки", "Микрофинансовые компании", "Страховые компании"],
    does: ["Помогать клиентам с кредитами, вкладами и переводами", "Решать, можно ли выдать кредит этому человеку", "Проверять платежи и отчётность банка"],
    portfolio: "Расчёт кредита и оценка заёмщика",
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
