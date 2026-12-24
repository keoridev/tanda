import { ExternalLink, ImagePlus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { hasCard, ResumeEntry, Teacher, TeacherProfile, toEntries } from "~entities/crm";
import { FacultyConfig } from "~entities/tanda-config";
import { TeacherPhoto } from "~features/tandaMentor";
import { shrinkPhoto } from "~shared/lib/photo";
import { EntriesEditor, EntryField } from "./EntriesEditor";
import { Field, Group } from "./kit";
import { dangerBtn, inputCls, primaryBtn, secondaryBtn } from "./styles";

type TextKey = "subject" | "position" | "experience" | "graduates";
type EntryKey = "jobs" | "education" | "projects";
type ListKey = "outcomes" | "program" | "schedule";

const TEXTS: { key: TextKey; label: string; placeholder: string }[] = [
  { key: "subject", label: "Что ведёт", placeholder: "Веб-программирование" },
  { key: "position", label: "Кем работает", placeholder: "Frontend-разработчик" },
  { key: "experience", label: "Общий опыт", placeholder: "4 года" },
  { key: "graduates", label: "Сколько выпускников", placeholder: "120" },
];

const ENTRIES: {
  key: EntryKey;
  title: string;
  hint: string;
  addLabel: string;
  fields: EntryField[];
}[] = [
  {
    key: "jobs",
    title: "Опыт работы",
    hint: "Последнее место работы поставьте первым.",
    addLabel: "Добавить место работы",
    fields: [
      { key: "title", label: "Должность", placeholder: "Преподаватель" },
      { key: "place", label: "Где", placeholder: "Колледж Comtehno" },
      { key: "years", label: "Годы", placeholder: "2021 – сейчас" },
      { key: "text", label: "Обязанности", placeholder: "Одно-два предложения", long: true },
    ],
  },
  {
    key: "education",
    title: "Образование",
    hint: "Вуз, колледж или курсы.",
    addLabel: "Добавить учёбу",
    fields: [
      { key: "title", label: "Специальность или курс", placeholder: "Информатика, бакалавр" },
      { key: "place", label: "Учебное заведение", placeholder: "КГТУ им. Раззакова" },
      { key: "years", label: "Годы", placeholder: "2015 – 2019" },
    ],
  },
  {
    key: "projects",
    title: "Проекты",
    hint: "Необязательно: свои работы или работы студентов.",
    addLabel: "Добавить проект",
    fields: [
      { key: "title", label: "Название", placeholder: "Сайт городской библиотеки" },
      { key: "link", label: "Ссылка", placeholder: "example.kg" },
      { key: "text", label: "Что это", placeholder: "Одно-два предложения", long: true },
    ],
  },
];

const LISTS: { key: ListKey; label: string; placeholder: string }[] = [
  { key: "outcomes", label: "Чему научит", placeholder: "Делать сайты с нуля\nРаботать в команде" },
  { key: "program", label: "Программа", placeholder: "Первый курс: HTML и CSS\nВторой курс: JavaScript" },
  { key: "schedule", label: "Расписание и консультации", placeholder: "Понедельник, 9:00–12:00" },
];

const split = (text: string, by: RegExp) => [
  ...new Set(text.split(by).map((l) => l.trim()).filter(Boolean)),
];

/** Пустые поля и записи без названия не храним; ссылке без https:// дописываем его */
const cleanEntries = (items: ResumeEntry[]): ResumeEntry[] =>
  items
    .map((e) => {
      const entry = Object.fromEntries(
        Object.entries(e)
          .map(([k, v]) => [k, (v ?? "").trim()])
          .filter(([, v]) => v),
      ) as unknown as ResumeEntry;
      if (entry.link && !/^https?:\/\//i.test(entry.link)) entry.link = `https://${entry.link}`;
      return entry;
    })
    .filter((e) => Object.keys(e).length > 0);

const toDraft = (name: string, directionId: string, p: TeacherProfile = {}) => ({
  name,
  directionId,
  photo: p.photo ?? "",
  bio: p.bio ?? "",
  subject: p.subject ?? "",
  position: p.position ?? "",
  experience: p.experience ?? "",
  graduates: p.graduates ?? "",
  skills: (p.skills ?? []).join(", "),
  jobs: p.jobs ?? [],
  education: toEntries(p.education),
  projects: p.projects ?? [],
  outcomes: (p.outcomes ?? []).join("\n"),
  program: (p.program ?? []).join("\n"),
  schedule: (p.schedule ?? []).join("\n"),
});

type Draft = ReturnType<typeof toDraft>;

/** Что ещё стоит заполнить: показываем подсказкой, сохранять можно и без этого */
const emptyParts = (d: Draft) =>
  [
    [d.photo, "фото"],
    [d.subject, "что ведёт"],
    [d.bio, "о себе"],
    [d.jobs.length, "опыт работы"],
    [d.education.length, "образование"],
    [d.skills, "навыки"],
    [d.outcomes, "чему научит"],
  ]
    .filter(([value]) => !value)
    .map(([, label]) => label as string);
const PARTS = 7;

/** Все данные преподавателя. Ученики увидят изменения после «Сохранить» */
export const TeacherForm: React.FC<{
  teacher: Teacher;
  faculties: FacultyConfig[];
  busy: boolean;
  onSave: (patch: { name: string; directionId: string; profile: TeacherProfile }) => void;
  onDirty: (dirty: boolean) => void;
}> = ({ teacher, faculties, busy, onSave, onDirty }) => {
  const [draft, setDraft] = useState(() =>
    toDraft(teacher.name, teacher.directionId, teacher.profile),
  );
  const [error, setError] = useState("");
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const dirty =
    JSON.stringify(draft) !==
    JSON.stringify(toDraft(teacher.name, teacher.directionId, teacher.profile));
  const empty = emptyParts(draft);

  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);

  const pickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      set({ photo: await shrinkPhoto(file) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Фото не загрузилось");
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = draft.name.trim();
    if (name.length < 2) {
      setError("Напишите фамилию и имя.");
      return;
    }
    const lists = {
      jobs: cleanEntries(draft.jobs),
      education: cleanEntries(draft.education),
      projects: cleanEntries(draft.projects),
    };
    const nameless = ENTRIES.find(({ key }) => lists[key].some((x) => !x.title));
    if (nameless) {
      setError(`«${nameless.title}»: заполните поле «${nameless.fields[0].label}» или удалите запись.`);
      return;
    }
    setError("");
    const profile: TeacherProfile = {
      photo: draft.photo,
      bio: draft.bio.trim(),
      subject: draft.subject.trim(),
      position: draft.position.trim(),
      experience: draft.experience.trim(),
      graduates: draft.graduates.trim(),
      skills: split(draft.skills, /[,\n]/),
      ...lists,
      outcomes: split(draft.outcomes, /\n/),
      program: split(draft.program, /\n/),
      schedule: split(draft.schedule, /\n/),
      legacyId: teacher.profile?.legacyId,
    };
    // в форме остаётся то же, что сохранено, без лишних пробелов
    setDraft(toDraft(name, draft.directionId, profile));
    onSave({ name, directionId: draft.directionId, profile });
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <div>
        <p className="text-sm text-slate-700">
          <b>Заполнено {PARTS - empty.length} из {PARTS}.</b>{" "}
          {empty.length > 0 ? `Можно добавить: ${empty.join(", ")}.` : "Карточка полная."}
        </p>
        <span
          aria-hidden="true"
          className="mt-2 block h-3.5 overflow-hidden rounded-full border-2 border-[var(--line)]"
        >
          <span
            className="block h-full bg-brand-600 transition-[width] duration-300"
            style={{ width: `${((PARTS - empty.length) / PARTS) * 100}%` }}
          />
        </span>
      </div>

      <Group title="Главное">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="flex shrink-0 items-center gap-3 sm:w-40 sm:flex-col sm:items-stretch">
            <TeacherPhoto
              teacher={{ name: draft.name || "?", profile: { photo: draft.photo } }}
              className="h-24 w-24 rounded-xl border-2 text-3xl sm:h-40 sm:w-40"
            />
            <div className="flex flex-col gap-2">
              <label className={`${secondaryBtn} focus-within:ring-2 focus-within:ring-brand-600`}>
                <ImagePlus aria-hidden="true" className="h-4 w-4" />
                {draft.photo ? "Заменить" : "Фото"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={pickPhoto}
                  aria-label="Фото преподавателя"
                  className="sr-only"
                />
              </label>
              {draft.photo && (
                <button type="button" onClick={() => set({ photo: "" })} className={dangerBtn}>
                  Убрать фото
                </button>
              )}
            </div>
          </div>
          <div className="grid min-w-0 flex-1 content-start gap-3 sm:grid-cols-2">
            <Field label="Фамилия и имя">
              <input
                value={draft.name}
                onChange={(e) => set({ name: e.target.value })}
                maxLength={100}
                className={inputCls}
              />
            </Field>
            <Field label="Направление">
              <select
                value={draft.directionId}
                onChange={(e) => set({ directionId: e.target.value })}
                className={inputCls}
              >
                {!faculties.some((f) => f.id === draft.directionId) && (
                  <option value={draft.directionId}>Направление удалено, выберите другое</option>
                )}
                {faculties.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </Field>
            {TEXTS.map(({ key, label, placeholder }) => (
              <Field key={key} label={label}>
                <input
                  value={draft[key]}
                  onChange={(e) => set({ [key]: e.target.value })}
                  maxLength={150}
                  placeholder={placeholder}
                  className={inputCls}
                />
              </Field>
            ))}
          </div>
        </div>
        <div className="mt-3 space-y-3">
          <Field label="О преподавателе">
            <textarea
              rows={4}
              value={draft.bio}
              onChange={(e) => set({ bio: e.target.value })}
              maxLength={2000}
              placeholder="Два-три предложения: где работал, что любит в своём предмете"
              className={inputCls}
            />
          </Field>
          <Field label="Навыки через запятую">
            <input
              value={draft.skills}
              onChange={(e) => set({ skills: e.target.value })}
              maxLength={600}
              placeholder="React, Figma, работа с детьми"
              className={inputCls}
            />
          </Field>
        </div>
      </Group>

      {ENTRIES.map(({ key, ...section }) => (
        <EntriesEditor
          key={key}
          {...section}
          items={draft[key]}
          onChange={(items) => set({ [key]: items })}
        />
      ))}

      <Group title="Занятия" hint="Каждый пункт с новой строки. Пустые разделы ученик не увидит.">
        <div className="grid gap-3 sm:grid-cols-2">
          {LISTS.map(({ key, label, placeholder }) => (
            <Field key={key} label={label}>
              <textarea
                rows={5}
                value={draft[key]}
                onChange={(e) => set({ [key]: e.target.value })}
                maxLength={4000}
                placeholder={placeholder}
                className={inputCls}
              />
            </Field>
          ))}
        </div>
      </Group>

      {/* форма длинная: «Сохранить» всегда под рукой */}
      <div className="sticky bottom-0 z-10 -mx-3 flex flex-wrap items-center gap-3 border-t-2 border-[var(--line)] bg-white px-3 py-3 sm:-mx-5 sm:px-5">
        {error && (
          <p role="alert" className="w-full text-sm font-medium text-rose-600">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !dirty} className={primaryBtn}>
          {dirty ? "Сохранить" : "Сохранено"}
        </button>
        {!dirty && teacher.active && hasCard(teacher) && (
          <a
            href={`/mentors/${teacher.id}`}
            target="_blank"
            rel="noreferrer"
            className={secondaryBtn}
          >
            <ExternalLink aria-hidden="true" className="h-4 w-4" />
            Посмотреть как ученик
          </a>
        )}
        {dirty && <span className="text-sm text-slate-600">Есть несохранённые изменения</span>}
      </div>
    </form>
  );
};
