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
const META: Record<string, { color: string; tools: string[]; places: string[]; does?: string[][]; portfolio?: string }> = {
  "dir-pi": {
    color: "#0c7d70",
    tools: ["HTML и CSS", "JavaScript", "React", "Git"],
    places: ["IT-компании", "Веб-студии", "Фриланс"],
    does: [["Верстаешь сайты","по макету делаешь страницы, которые работают на телефоне и компьютере"],["Пишешь код","кнопки, формы, анимации на JavaScript и React"],["Чинишь ошибки","находишь, почему страница ведёт себя не так, и исправляешь"]],
    portfolio: "Свой сайт или интернет-магазин",
  },
  "dir-design": {
    color: "#6d42c1",
    tools: ["Figma", "Photoshop", "Illustrator", "After Effects"],
    places: ["Дизайн-студии", "Рекламные агентства", "Фриланс"],
    does: [["Рисуешь интерфейсы","экраны приложений и сайтов в Figma"],["Делаешь визуал","баннеры, логотипы, обложки для соцсетей"],["Оживляешь картинку","простая анимация и видеомонтаж"]],
    portfolio: "Портфолио из 3–5 экранов приложения и фирменный стиль",
  },
  "dir-po": {
    color: "#2456c9",
    tools: ["Python", "PHP", "PostgreSQL", "Docker"],
    places: ["IT-компании", "Банки", "Госучреждения"],
    does: [["Пишешь программы","логика приложения: что происходит после нажатия кнопки"],["Работаешь с данными","сохраняешь и достаёшь информацию из базы"],["Тестируешь и запускаешь","проверяешь, что всё работает, и выкладываешь на сервер"]],
    portfolio: "Рабочее приложение с базой данных",
  },
  "dir-to": {
    color: "#b4501a",
    tools: ["Windows Server", "Linux", "Cisco", "Сетевое оборудование"],
    places: ["Провайдеры", "Сервисные центры", "IT-отделы компаний"],
    does: [["Собираешь и чинишь компьютеры","находишь неисправность и меняешь деталь"],["Настраиваешь сети","Wi-Fi, роутеры, доступ к интернету в офисе"],["Ставишь программы","настраиваешь серверы и рабочие места сотрудников"]],
    portfolio: "Настроенная офисная сеть и сервер",
  },
  "dir-asoiu": {
    color: "#0e6d87",
    tools: ["SQL", "PostgreSQL", "Excel", "Python"],
    places: ["Банки", "Заводы и предприятия", "IT-компании"],
    does: [["Автоматизируешь рутину","программа вместо ручных таблиц и бумаг"],["Работаешь с базами данных","учёт, отчёты, аналитика для предприятия"],["Настраиваешь системы","подключаешь оборудование и программы друг к другу"]],
    portfolio: "Система учёта с отчётами",
  },
  "dir-mgmt": {
    color: "#a82e58",
    tools: ["Jira", "Trello", "Notion", "Excel"],
    places: ["IT-компании", "Торговые компании", "Свой бизнес"],
    does: [["Ставишь задачи команде","кто что делает и к какому сроку"],["Планируешь проекты","бюджет, этапы, риски"],["Общаешься с клиентами","узнаёшь, что им нужно, и договариваешься"]],
    portfolio: "План реального проекта с бюджетом и сроками",
  },
  "dir-econ": {
    color: "#80610a",
    tools: ["1С:Бухгалтерия", "Excel", "Налоговые онлайн-сервисы"],
    places: ["Бухгалтерии компаний", "Аудиторские фирмы", "Госучреждения"],
    does: [["Ведёшь учёт","доходы, расходы, документы компании в 1С"],["Считаешь налоги","готовишь отчёты для налоговой"],["Анализируешь цифры","где компания теряет деньги и где можно заработать"]],
    portfolio: "Финансовый отчёт условной компании",
  },
  "dir-bank": {
    color: "#2d6a33",
    tools: ["Банковские программы", "Excel", "1С"],
    places: ["Банки", "Микрофинансовые компании", "Страховые компании"],
    does: [["Работаешь с клиентами","кредиты, вклады, переводы"],["Оцениваешь риски","можно ли выдать кредит этому человеку"],["Следишь за операциями","проверяешь платежи и отчётность банка"]],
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
