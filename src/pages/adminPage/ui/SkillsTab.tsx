import React, { useState } from "react";
import { Plus } from "lucide-react";
import {
  AVAILABLE_ICON_NAMES,
  calculateMaxPossiblePerSkill,
  renderSkillIcon,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { Field, Row } from "./kit";
import { dangerBtn, inputCls, primaryBtn } from "./styles";

export const SkillsTab: React.FC = () => {
  const skills = useTandaConfigStore((s) => s.skills);
  const questions = useTandaConfigStore((s) => s.questions);
  const addSkill = useTandaConfigStore((s) => s.addSkill);
  const updateSkill = useTandaConfigStore((s) => s.updateSkill);
  const deleteSkill = useTandaConfigStore((s) => s.deleteSkill);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const maxPerSkill = calculateMaxPossiblePerSkill(questions, skills);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => addSkill()} className={primaryBtn}>
          <Plus aria-hidden="true" className="h-5 w-5" />
          Добавить навык
        </button>
      </div>

      <div className="space-y-2">
        {skills.map((skill) => {
          const open = expandedId === skill.id;
          return (
            <Row
              key={skill.id}
              open={open}
              onToggle={() => setExpandedId(open ? null : skill.id)}
              lead={
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: skill.color }}
                >
                  {renderSkillIcon(skill.iconName, 18)}
                </span>
              }
              title={skill.name}
              meta={`Можно набрать до ${maxPerSkill[skill.id] || 0} баллов`}
            >
              <Field label="Название">
                <input
                  value={skill.name}
                  onChange={(e) =>
                    updateSkill(skill.id, { name: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label="Описание">
                <textarea
                  rows={2}
                  value={skill.description}
                  onChange={(e) =>
                    updateSkill(skill.id, { description: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>

              <div>
                <p className="mb-1.5 text-sm font-semibold text-slate-800">Иконка и цвет</p>
                <div className="flex flex-wrap items-center gap-1">
                  {AVAILABLE_ICON_NAMES.map((iconName) => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => updateSkill(skill.id, { iconName })}
                      aria-label={iconName}
                      aria-pressed={skill.iconName === iconName}
                      className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-md ${
                        skill.iconName === iconName
                          ? "bg-brand-600 text-white"
                          : "text-slate-500 hover:bg-slate-100"
                      }`}
                    >
                      {renderSkillIcon(iconName, 20)}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={skill.color}
                    onChange={(e) =>
                      updateSkill(skill.id, { color: e.target.value })
                    }
                    aria-label="Цвет навыка"
                    className="ml-2 h-10 w-12 cursor-pointer"
                  />
                </div>
              </div>

              {skills.length > 1 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Удалить навык «${skill.name}»? Его баллы в вопросах и веса в направлениях также будут удалены.`,
                        )
                      ) {
                        deleteSkill(skill.id);
                      }
                    }}
                    className={dangerBtn}
                  >
                    Удалить
                  </button>
                </div>
              )}
            </Row>
          );
        })}
      </div>
    </div>
  );
};
