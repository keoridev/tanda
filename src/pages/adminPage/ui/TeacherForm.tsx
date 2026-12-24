import { ExternalLink, ImagePlus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { hasCard, Teacher, TeacherProfile } from "~entities/crm";
import { FacultyConfig } from "~entities/tanda-config";
import { TeacherPhoto } from "~features/tandaMentor";
import { shrinkPhoto } from "~shared/lib/photo";
import { Field, Group } from "./kit";
import { dangerBtn, inputCls, primaryBtn, secondaryBtn } from "./styles";

type TextKey = "subject" | "position" | "experience";
type ListKey = "outcomes" | "program" | "schedule" | "education";

const TEXTS: { key: TextKey; label: string; placeholder: string }[] = [
  { key: "subject", label: "Что ведёт", placeholder: "Веб-программирование" },
  { key: "position", label: "Кем работает", placeholder: "Frontend-разработчик" },
  { key: "experience", label: "Опыт", placeholder: "4 года" },
];

const LISTS: { key: ListKey; label: string; placeholder: string }[] = [
  { key: "outcomes", label: "Чему научит", placeholder: "Делать сайты с нуля\nРаботать в команде" },
  { key: "program", label: "Программа", placeholder: "Первый курс: HTML и CSS\nВторой курс: JavaScript" },
  { key: "schedule", label: "Расписание и консультации", placeholder: "Понедельник, 9:00–12:00" },
  { key: "education", label: "Образование", placeholder: "КГТУ, информатика, 2019" },
];

const lines = (text: string) =>
  text.split("\n").map((l) => l.trim()).filter(Boolean);

const toDraft = (t: Teacher) => ({
  name: t.name,
  directionId: t.directionId,
  photo: t.profile?.photo ?? "",
  bio: t.profile?.bio ?? "",
  subject: t.profile?.subject ?? "",
  position: t.profile?.position ?? "",
  experience: t.profile?.experience ?? "",
  outcomes: (t.profile?.outcomes ?? []).join("\n"),
  program: (t.profile?.program ?? []).join("\n"),
  schedule: (t.profile?.schedule ?? []).join("\n"),
  education: (t.profile?.education ?? []).join("\n"),
});

/** Все данные преподавателя. Ученики увидят изменения после «Сохранить» */
export const TeacherForm: React.FC<{
  teacher: Teacher;
  faculties: FacultyConfig[];
  busy: boolean;
  onSave: (patch: { name: string; directionId: string; profile: TeacherProfile }) => void;
  onDirty: (dirty: boolean) => void;
}> = ({ teacher, faculties, busy, onSave, onDirty }) => {
  const [draft, setDraft] = useState(() => toDraft(teacher));
  const [error, setError] = useState("");
  const set = (patch: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...patch }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(teacher));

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
    setError("");
    const clean = {
      ...draft,
      name,
      bio: draft.bio.trim(),
      subject: draft.subject.trim(),
      position: draft.position.trim(),
      experience: draft.experience.trim(),
      outcomes: lines(draft.outcomes),
      program: lines(draft.program),
      schedule: lines(draft.schedule),
      education: lines(draft.education),
    };
    // в форме остаётся то же, что сохранено, без лишних пробелов
    setDraft({
      ...clean,
      outcomes: clean.outcomes.join("\n"),
      program: clean.program.join("\n"),
      schedule: clean.schedule.join("\n"),
      education: clean.education.join("\n"),
    });
    const { name: savedName, directionId, ...profile } = clean;
    onSave({
      name: savedName,
      directionId,
      profile: { ...profile, legacyId: teacher.profile?.legacyId },
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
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
        <div className="mt-3">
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
        </div>
      </Group>

      <Group title="Подробности" hint="Каждый пункт с новой строки. Пустые разделы ученик не увидит.">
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

      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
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
