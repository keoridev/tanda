import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  CircleHelp,
  ExternalLink,
  GraduationCap,
  LogOut,
  Menu,
  Play,
  Puzzle,
  Scale,
  Settings,
  Users,
  X,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ORGS, useTandaConfigStore } from "~entities/tanda-config";
import { hasSession, isRemote, signOut } from "~entities/crm";
import { LoginScreen } from "./ui/LoginScreen";
import { TeachersTab } from "./ui/TeachersTab";
import { ReportTab } from "./ui/ReportTab";
import { PinScreen } from "./ui/PinGate";
import { usePinGate } from "./ui/usePinGate";
import { QuestionsTab } from "./ui/QuestionsTab";
import { FacultiesTab } from "./ui/FacultiesTab";
import { MatrixSimulatorTab } from "./ui/MatrixSimulatorTab";
import { SkillsTab } from "./ui/SkillsTab";
import { SettingsTab } from "./ui/SettingsTab";
import { EASE } from "~shared/ui/motion";
import { LogoMark } from "~shared/ui/logo";
import { ThemeToggle } from "~shared/ui/theme-toggle";
const sideLink =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white";

type AdminTabId =
  | "report"
  | "teachers"
  | "questions"
  | "faculties"
  | "skills"
  | "matrix"
  | "settings";

interface AdminTab {
  id: AdminTabId;
  label: string;
  short: string;
  icon: React.ElementType;
  hint: string;
}

/** short: что внутри, одной строкой в меню. hint: подробное пояснение над содержимым. */
const GROUPS: { title: string; tabs: AdminTab[] }[] = [
  {
    title: "Работа с учениками",
    tabs: [
      { id: "report", label: "Отчёт", short: "Сколько учеников пришло", icon: BarChart3, hint: "Сколько мастер-классов провёл каждый преподаватель, сколько учеников и из каких школ. Выберите период и скачайте таблицу для Excel." },
      { id: "teachers", label: "Преподаватели", short: "Карточки и QR-коды", icon: Users, hint: "Добавьте преподавателя и заполните его карточку: её увидят ученики в результате теста. Впишите школу перед выездом и покажите ученикам QR-код: преподаватель и школа подставятся в форму сами." },
    ],
  },
  {
    title: "Что видит ученик",
    tabs: [
      { id: "questions", label: "Вопросы", short: "Вопросы и ответы теста", icon: CircleHelp, hint: "Вопросы теста и варианты ответов. Каждый ответ добавляет баллы к навыкам." },
      { id: "faculties", label: "Направления", short: "Описание и профессии", icon: GraduationCap, hint: "Описание, профессии, срок обучения и картинка каждого направления: это видят ученики." },
      { id: "skills", label: "Навыки", short: "Названия и цвета", icon: Puzzle, hint: "Названия и цвета навыков, которые показываются ученику в результате." },
      { id: "matrix", label: "Веса", short: "Как считается процент", icon: Scale, hint: "Какие навыки важны для каждого направления. От этого зависит процент совпадения." },
    ],
  },
  {
    title: "Система",
    tabs: [
      { id: "settings", label: "Настройки", short: "Копия и сброс", icon: Settings, hint: "Резервная копия настроек и сброс к исходным." },
    ],
  },
];

const TABS: AdminTab[] = GROUPS.flatMap((g) => g.tabs);


export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const adminPin = useTandaConfigStore((s) => s.settings.adminPin);
  const org = useTandaConfigStore((s) => s.org);
  const setOrg = useTandaConfigStore((s) => s.setOrg);

  const [activeTab, setActiveTab] = useState<AdminTabId>("report");
  const { pin, unlocked, unlock, lock } = usePinGate(adminPin);
  const [signedIn, setSignedIn] = useState(hasSession);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // с общей базой — вход по почте и паролю, без неё — PIN этого браузера
  if (isRemote && !signedIn) {
    return <LoginScreen onSignedIn={() => setSignedIn(true)} />;
  }
  if (!isRemote && !unlocked) {
    return <PinScreen pin={pin} onUnlock={unlock} />;
  }

  const exit = () => {
    if (isRemote) {
      signOut();
      setSignedIn(false);
    } else {
      lock();
    }
  };

  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  const orgInfo = ORGS.find((o) => o.id === org);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <span className="flex items-center gap-2.5 font-display text-lg font-bold text-white">
          <LogoMark className="h-9 w-9" />
          Админка
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle className="text-white! hover:bg-white/15!" />
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Закрыть меню"
            className="cursor-pointer rounded-lg p-2 text-white hover:bg-white/15 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="px-5 pb-4">
        <p className="mb-1.5 text-sm font-semibold text-white/75">Что настраиваем</p>
        <div role="group" aria-label="Система" className="grid grid-cols-2 gap-1 rounded-lg border border-white/25 p-1">
          {ORGS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={org === o.id}
              onClick={() => setOrg(o.id)}
              className={`cursor-pointer rounded-md px-2 py-1.5 text-sm font-semibold transition-colors ${
                org === o.id ? "bg-[#fff] text-night" : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {o.name}
            </button>
          ))}
        </div>
      </div>

      <nav aria-label="Разделы админки" className="flex-1 overflow-y-auto px-3 pb-4">
        {GROUPS.map((g) => (
          <div key={g.title} className="mt-4 first:mt-0">
            <p className="px-2 pb-1.5 text-xs font-semibold text-white/65">{g.title}</p>
            <ul className="space-y-0.5">
              {g.tabs.map((tab) => {
                const on = activeTab === tab.id;
                return (
                  <li key={tab.id}>
                    <button
                      type="button"
                      aria-current={on ? "page" : undefined}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMenuOpen(false);
                        window.scrollTo({ top: 0 });
                      }}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                        on ? "bg-sun-400 text-ink" : "text-white hover:bg-white/10"
                      }`}
                    >
                      <tab.icon aria-hidden="true" className={`h-5 w-5 shrink-0 ${on ? "" : "text-white/70"}`} />
                      <span className="min-w-0">
                        <span className={`block ${on ? "font-bold" : "font-semibold"}`}>{tab.label}</span>
                        <span className={`block truncate text-xs ${on ? "" : "text-white/65"}`}>{tab.short}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-0.5 border-t border-white/15 px-3 py-3">
        <button type="button" onClick={() => navigate("/test")} className={sideLink}>
          <Play aria-hidden="true" className="h-4 w-4" /> Пройти тест как ученик
        </button>
        <button type="button" onClick={() => navigate("/")} className={sideLink}>
          <ExternalLink aria-hidden="true" className="h-4 w-4" /> Открыть сайт
        </button>
        <button type="button" onClick={exit} className={sideLink}>
          <LogOut aria-hidden="true" className="h-4 w-4" /> Выйти
        </button>

      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface lg:flex">
      {/* Боковое меню на компьютере */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 bg-ink lg:block">
        {sidebar}
      </aside>

      {/* На телефоне: верхняя полоса и выезжающее меню */}
      <header className="sticky top-0 z-30 flex items-center gap-3 bg-ink px-4 py-3 text-white lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Открыть меню"
          className="cursor-pointer rounded-lg border border-white/30 p-2 text-white"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-display font-bold">{currentTab.label}</span>
        <span className="ml-auto text-sm font-semibold">{orgInfo?.name}</span>
      </header>
      <AnimatePresence>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            type="button"
            aria-label="Закрыть меню"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 cursor-default bg-ink/50"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.28, ease: EASE }}
            className="absolute inset-y-0 left-0 w-[85%] max-w-xs bg-ink"
          >
            {sidebar}
          </motion.aside>
        </div>
      )}
      </AnimatePresence>

      <main className="min-w-0 flex-1 px-4 pb-16 pt-6 sm:px-8 lg:pt-10">
        <div className="mx-auto max-w-6xl">
        <div className="mb-6 hidden flex-wrap items-start justify-between gap-3 border-b-[3px] border-[var(--line)] pb-5 lg:flex">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">{currentTab.label}</h1>
            <p className="mt-1.5 max-w-2xl text-slate-700">{currentTab.hint}</p>
          </div>
          <p className="rounded-full bg-brand-600 px-4 py-2 text-sm font-bold text-white">
            {orgInfo?.kind} {orgInfo?.name}
          </p>
        </div>
        <p className="mb-4 text-sm text-slate-700 lg:hidden">{currentTab.hint}</p>
        {["questions", "faculties", "skills", "matrix"].includes(activeTab) && (
          <p className="box-sm mb-5 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            Изменения сохраняются сразу, но только в этом браузере: ученики на своих телефонах их не увидят.
          </p>
        )}
        {!isRemote && (activeTab === "report" || activeTab === "teachers") && (
          <p className="mb-5 box-sm bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            Общая база не подключена: преподаватели и ученики видны только на
            этом компьютере. Как подключить: файл SUPABASE.md.
          </p>
        )}
        {activeTab === "report" && <ReportTab />}
        {activeTab === "teachers" && <TeachersTab />}
        {activeTab === "questions" && <QuestionsTab />}
        {activeTab === "faculties" && <FacultiesTab />}
        {activeTab === "matrix" && <MatrixSimulatorTab />}
        {activeTab === "skills" && <SkillsTab />}
        {activeTab === "settings" && <SettingsTab />}
        </div>
      </main>
    </div>
  );
};
