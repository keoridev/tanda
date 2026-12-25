import { Plus, X } from "lucide-react";
import React, { useState } from "react";
import { useTandaConfigStore } from "~entities/tanda-config";
import { Badge, Field, Group, Lead, Row } from "./kit";
import {
  dangerBtn,
  inputCls,
  primaryBtn,
  secondaryBtn,
} from "./styles";

const IMAGE_PRESETS = [
  { label: "Ноутбук", url: "/tanda/faculty/po.svg" },
  { label: "Сервер", url: "/tanda/faculty/povt.svg" },
  { label: "База данных", url: "/tanda/faculty/isit.svg" },
  { label: "Сайт и код", url: "/tanda/faculty/pi.svg" },
  { label: "Дизайн", url: "/tanda/faculty/dpo.svg" },
  { label: "График", url: "/tanda/faculty/bi.svg" },
  { label: "Доска задач", url: "/tanda/faculty/pm.svg" },
  { label: "Банк", url: "/tanda/faculty/bank.svg" },
];

export const FacultiesTab: React.FC = () => {
  const faculties = useTandaConfigStore((s) => s.faculties);
  const skills = useTandaConfigStore((s) => s.skills);
  const addFaculty = useTandaConfigStore((s) => s.addFaculty);
  const updateFaculty = useTandaConfigStore((s) => s.updateFaculty);
  const deleteFaculty = useTandaConfigStore((s) => s.deleteFaculty);
  const moveFaculty = useTandaConfigStore((s) => s.moveFaculty);
  const setFacultySkillWeight = useTandaConfigStore(
    (s) => s.setFacultySkillWeight,
  );

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [professionDraft, setProfessionDraft] = useState("");

  const toggle = (id: string | null) => {
    setProfessionDraft("");
    setExpandedId(id);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => toggle(addFaculty())}
          className={primaryBtn}
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
          Добавить направление
        </button>
      </div>

      <div className="space-y-2">
        {faculties.map((fac, idx) => {
          const open = expandedId === fac.id;
          const hasWeights = skills.some(
            (s) => (fac.skillWeights[s.id] || 0) > 0,
          );
          const addProfession = () => {
            const value = professionDraft.trim();
            if (value && !fac.professions.includes(value)) {
              updateFaculty(fac.id, {
                professions: [...fac.professions, value],
              });
            }
            setProfessionDraft("");
          };

          return (
            <Row
              key={fac.id}
              open={open}
              onToggle={() => toggle(open ? null : fac.id)}
              muted={!fac.enabled}
              lead={<Lead>{fac.code || idx + 1}</Lead>}
              title={fac.name}
              meta={
                <>
                  {fac.enabled && !hasWeights && <Badge warn>Нет весов</Badge>}
                  <span className="line-clamp-1">{fac.professions.join(", ")}</span>
                </>
              }
            >
              <Group title="Основное">
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="sm:col-span-4">
                  <Field label="Название">
                    <textarea
                      rows={2}
                      value={fac.name}
                      onChange={(e) =>
                        updateFaculty(fac.id, { name: e.target.value })
                      }
                      className={inputCls}
                    />
                  </Field>
                </div>
                <Field label="Код">
                  <input
                    value={fac.code}
                    onChange={(e) =>
                      updateFaculty(fac.id, { code: e.target.value })
                    }
                    className={inputCls}
                  />
                </Field>
                <div className="sm:col-span-3">
                <Field label="Срок обучения">
                  <textarea
                    rows={2}
                    value={fac.duration}
                    onChange={(e) =>
                      updateFaculty(fac.id, { duration: e.target.value })
                    }
                    className={inputCls}
                  />
                </Field>
                </div>
              </div>
              </Group>

              <Group title="Профессии">
                <div className="mb-2 flex flex-wrap gap-2">
                  {fac.professions.map((prof) => (
                    <span
                      key={prof}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 py-1 pl-3 pr-1 text-sm font-medium text-slate-900"
                    >
                      {prof}
                      <button
                        type="button"
                        onClick={() =>
                          updateFaculty(fac.id, {
                            professions: fac.professions.filter(
                              (p) => p !== prof,
                            ),
                          })
                        }
                        aria-label={`Удалить «${prof}»`}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-slate-600 hover:bg-slate-200 hover:text-rose-600"
                      >
                        <X aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  value={professionDraft}
                  onChange={(e) => setProfessionDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addProfession();
                    }
                  }}
                  onBlur={addProfession}
                  placeholder="Новая профессия, затем Enter"
                  aria-label="Новая профессия"
                  className={`${inputCls} sm:max-w-sm`}
                />
              </Group>

              <Group
                title="Важные навыки"
                hint="От 0 до 100: чем больше, тем сильнее навык ведёт к этому направлению."
              >
                <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  {skills.map((skill) => {
                    const weight = Math.max(0, fac.skillWeights[skill.id] || 0);
                    return (
                      <label
                        key={skill.id}
                        className="flex items-center gap-3 text-sm text-slate-700"
                      >
                        <span className="w-28 shrink-0 leading-tight sm:w-36">
                          {skill.name}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={weight}
                          onChange={(e) =>
                            setFacultySkillWeight(
                              fac.id,
                              skill.id,
                              Number(e.target.value),
                            )
                          }
                          className="min-w-0 flex-1 cursor-pointer accent-brand-600"
                        />
                        <span className="w-8 shrink-0 text-right tabular-nums">
                          {weight}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </Group>

              <Group title="Что прочитает ученик">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Почему подходит студенту">
                  <textarea
                    rows={3}
                    value={fac.reason}
                    onChange={(e) =>
                      updateFaculty(fac.id, { reason: e.target.value })
                    }
                    className={inputCls}
                  />
                </Field>
                <Field label="Описание программы">
                  <textarea
                    rows={3}
                    value={fac.description}
                    onChange={(e) =>
                      updateFaculty(fac.id, { description: e.target.value })
                    }
                    className={inputCls}
                  />
                </Field>
              </div>
              </Group>

              <details>
                <summary className="cursor-pointer py-2.5 text-sm font-semibold text-slate-900">
                  Картинка и цвет
                </summary>
                <div className="mt-2 grid gap-3 sm:grid-cols-4">
                  <Field label="Готовая картинка">
                    <select
                      value={
                        IMAGE_PRESETS.some((p) => p.url === fac.image)
                          ? fac.image
                          : ""
                      }
                      onChange={(e) =>
                        e.target.value &&
                        updateFaculty(fac.id, { image: e.target.value })
                      }
                      className={inputCls}
                    >
                      <option value="">Своя ссылка</option>
                      {IMAGE_PRESETS.map((p) => (
                        <option key={p.url} value={p.url}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Ссылка на картинку">
                      <input
                        value={fac.image}
                        onChange={(e) =>
                          updateFaculty(fac.id, { image: e.target.value })
                        }
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <Field label="Цвет">
                    <input
                      type="color"
                      value={fac.accentColor || "#0D9488"}
                      onChange={(e) =>
                        updateFaculty(fac.id, { accentColor: e.target.value })
                      }
                      className="h-9 w-full cursor-pointer"
                    />
                  </Field>
                </div>
              </details>

              <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => moveFaculty(fac.id, "up")}
                  disabled={idx === 0}
                  className={secondaryBtn}
                >
                  Выше
                </button>
                <button
                  type="button"
                  onClick={() => moveFaculty(fac.id, "down")}
                  disabled={idx === faculties.length - 1}
                  className={secondaryBtn}
                >
                  Ниже
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateFaculty(fac.id, { enabled: !fac.enabled })
                  }
                  className={secondaryBtn}
                >
                  {fac.enabled ? "Скрыть от учеников" : "Показать ученикам"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Удалить направление «${fac.name}»?`)) {
                      deleteFaculty(fac.id);
                    }
                  }}
                  className={`${dangerBtn} sm:ml-auto`}
                >
                  Удалить
                </button>
              </div>
            </Row>
          );
        })}
      </div>
    </div>
  );
};
