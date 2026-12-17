import {
  BarChart3,
  CircleHelp,
  GraduationCap,
  Puzzle,
  Scale,
  Settings,
  Users,
} from "lucide-react";
import React, { useState } from "react";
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
import { linkBtn } from "./ui/styles";

const TABS = [
  { id: "report", label: "Отчёт", icon: BarChart3, hint: "Сколько мастер-классов провёл каждый преподаватель, сколько учеников и из каких школ. Выберите период и скачайте таблицу для Excel." },
  { id: "teachers", label: "Преподаватели", icon: Users, hint: "Добавьте преподавателя, впишите школу перед выездом и покажите ученикам QR-код: преподаватель и школа подставятся в форму сами." },
  { id: "questions", label: "Вопросы", icon: CircleHelp, hint: "Вопросы теста и варианты ответов. Каждый ответ добавляет баллы к навыкам." },
  { id: "faculties", label: "Направления", icon: GraduationCap, hint: "Описание, профессии, срок обучения и картинка каждого направления: это видят ученики." },
  { id: "matrix", label: "Веса", icon: Scale, hint: "Какие навыки важны для каждого направления. От этого зависит процент совпадения." },
  { id: "skills", label: "Навыки", icon: Puzzle, hint: "Названия и цвета навыков, которые показываются ученику в результате." },
  { id: "settings", label: "Настройки", icon: Settings, hint: "Резервная копия настроек и сброс к исходным." },
] as const;

type AdminTabId = (typeof TABS)[number]["id"];

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const adminPin = useTandaConfigStore((s) => s.settings.adminPin);
  const org = useTandaConfigStore((s) => s.org);
  const setOrg = useTandaConfigStore((s) => s.setOrg);

  const [activeTab, setActiveTab] = useState<AdminTabId>("report");
  const { pin, unlocked, unlock, lock } = usePinGate(adminPin);
  const [signedIn, setSignedIn] = useState(hasSession);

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

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <span className="flex items-center gap-2 font-semibold text-gray-900">
              <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">T</span>
              TANDA · админка
            </span>
            <div className="flex gap-4">
              <button type="button" onClick={() => navigate("/test")} className={linkBtn}>
                Пройти тест
              </button>
              <button type="button" onClick={() => navigate("/")} className={linkBtn}>
                На сайт
              </button>
              <button type="button" onClick={exit} className={linkBtn}>
                Выйти
              </button>
            </div>
          </div>
          <div
            role="group"
            aria-label="Система"
            className="mt-3 inline-flex rounded-xl bg-gray-100 p-1"
          >
            {ORGS.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={org === o.id}
                onClick={() => setOrg(o.id)}
                className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                  org === o.id ? "bg-white text-brand-700 shadow-2xs" : "text-gray-600"
                }`}
              >
                {o.name} <span className="font-normal text-gray-500">· {o.kind}</span>
              </button>
            ))}
          </div>
          <nav className="-mx-1 flex gap-1 overflow-x-auto pb-px">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-2 py-3 text-sm ${
                  activeTab === tab.id
                    ? "border-brand-600 font-semibold text-brand-700"
                    : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                <tab.icon aria-hidden="true" className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6">
        <div className="mb-6 flex items-start gap-4 rounded-2xl bg-brand-600 p-5 text-white">
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-2xl">
            <currentTab.icon className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold">{currentTab.label}</h1>
            <p className="mt-1 text-sm text-white/85">{currentTab.hint}</p>
            <p className="mt-2 inline-block rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold">
              Сейчас открыта система: {ORGS.find((o) => o.id === org)?.name} · {ORGS.find((o) => o.id === org)?.kind}
            </p>
          </div>
        </div>
        {!isRemote && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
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
      </main>
    </div>
  );
};
