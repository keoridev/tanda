import { Plus, X } from "lucide-react";
import React, { useState } from "react";
import {
  calculateMaxPossiblePerSkill,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { Badge, Field, Group, Lead, Row } from "./kit";
import {
  dangerBtn,
  iconBtn,
  inputCls,
  primaryBtn,
  secondaryBtn,
} from "./styles";

const scoreCls = (value: number) =>
  value > 0
    ? "border-brand-600 bg-brand-50 font-bold text-brand-700"
    : value < 0
      ? "border-rose-600 bg-white font-bold text-rose-600"
      : "border-slate-200 bg-white text-slate-500";

export const QuestionsTab: React.FC = () => {
  const questions = useTandaConfigStore((s) => s.questions);
  const skills = useTandaConfigStore((s) => s.skills);
  const addQuestion = useTandaConfigStore((s) => s.addQuestion);
  const updateQuestion = useTandaConfigStore((s) => s.updateQuestion);
  const deleteQuestion = useTandaConfigStore((s) => s.deleteQuestion);
  const duplicateQuestion = useTandaConfigStore((s) => s.duplicateQuestion);
  const moveQuestion = useTandaConfigStore((s) => s.moveQuestion);
  const toggleQuestion = useTandaConfigStore((s) => s.toggleQuestion);
  const addOption = useTandaConfigStore((s) => s.addOption);
  const updateOption = useTandaConfigStore((s) => s.updateOption);
  const deleteOption = useTandaConfigStore((s) => s.deleteOption);
  const setOptionSkillScore = useTandaConfigStore((s) => s.setOptionSkillScore);

  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const maxPerSkill = calculateMaxPossiblePerSkill(questions, skills);
  const needle = search.trim().toLowerCase();
  const filtered = questions.filter(
    (q) =>
      !needle ||
      q.text.toLowerCase().includes(needle) ||
      q.category.toLowerCase().includes(needle) ||
      q.options.some((o) => o.text.toLowerCase().includes(needle)),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по вопросам и ответам"
          aria-label="Поиск по вопросам и ответам"
          className={inputCls}
        />
        <button
          type="button"
          onClick={() => {
            setSearch("");
            setExpandedId(addQuestion());
          }}
          className={`${primaryBtn} shrink-0`}
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
          Добавить вопрос
        </button>
      </div>

      <details className="rounded-xl border border-slate-300 bg-white px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-slate-900">
          Ученик видит {questions.filter((q) => q.enabled).length} из {questions.length}{" "}
          вопросов. Максимум баллов по навыкам
        </summary>
        <p className="mt-3 flex flex-wrap gap-2">
          {skills.map((s) => (
            <Badge key={s.id}>
              {s.name}: {maxPerSkill[s.id] || 0}
            </Badge>
          ))}
        </p>
      </details>

      <div className="space-y-2">
        {filtered.map((question) => {
          const index = questions.findIndex((q) => q.id === question.id);
          const open = expandedId === question.id;
          return (
            <Row
              key={question.id}
              open={open}
              onToggle={() => setExpandedId(open ? null : question.id)}
              muted={!question.enabled}
              lead={<Lead>{index + 1}</Lead>}
              title={question.text || "Без текста"}
              meta={
                <>
                  <Badge>{question.category || "без категории"}</Badge>
                  <span>Ответов: {question.options.length}</span>
                </>
              }
            >
              <Group title="Вопрос">
              <div className="space-y-3">
              <Field label="Текст вопроса">
                <textarea
                  rows={2}
                  value={question.text}
                  onChange={(e) =>
                    updateQuestion(question.id, { text: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Категория">
                  <input
                    value={question.category}
                    onChange={(e) =>
                      updateQuestion(question.id, { category: e.target.value })
                    }
                    className={inputCls}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Подсказка под вопросом">
                    <input
                      value={question.hint}
                      onChange={(e) =>
                        updateQuestion(question.id, { hint: e.target.value })
                      }
                      className={inputCls}
                    />
                  </Field>
                </div>
              </div>

              </div>
              </Group>

              <Group
                title="Ответы и баллы"
                hint="Подсвечены навыки, которым ответ добавляет баллы. Красные отнимают."
              >
              <div className="space-y-3">
              {question.options.map((opt) => (
                <div key={opt.id} className="rounded-xl border border-slate-300 bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <Lead>{opt.value}</Lead>
                    <input
                      value={opt.text}
                      onChange={(e) =>
                        updateOption(question.id, opt.id, {
                          text: e.target.value,
                        })
                      }
                      aria-label={`Ответ ${opt.value}`}
                      className={`${inputCls} font-semibold`}
                    />
                    {question.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => deleteOption(question.id, opt.id)}
                        aria-label={`Удалить ответ ${opt.value}`}
                        title="Удалить ответ"
                        className={iconBtn}
                      >
                        <X aria-hidden="true" className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-2 items-end gap-2 sm:grid-cols-3 lg:grid-cols-6">
                    {skills.map((skill) => {
                      const val = Number(opt.scores[skill.id] || 0);
                      return (
                        <label key={skill.id} className="block min-w-0">
                          <span className="mb-1 block text-xs leading-tight text-slate-700 [overflow-wrap:anywhere]">
                            {skill.name}
                          </span>
                          <input
                            type="number"
                            step={5}
                            value={val}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) =>
                              setOptionSkillScore(
                                question.id,
                                opt.id,
                                skill.id,
                                Number(e.target.value || 0),
                              )
                            }
                            className={`w-full rounded-lg border px-2 py-2 text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-600/40 ${scoreCls(val)}`}
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addOption(question.id)}
                className={secondaryBtn}
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Добавить ответ
              </button>
              </div>
              </Group>

              <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => moveQuestion(question.id, "up")}
                  disabled={index === 0}
                  className={secondaryBtn}
                >
                  Выше
                </button>
                <button
                  type="button"
                  onClick={() => moveQuestion(question.id, "down")}
                  disabled={index === questions.length - 1}
                  className={secondaryBtn}
                >
                  Ниже
                </button>
                <button
                  type="button"
                  onClick={() => toggleQuestion(question.id)}
                  className={secondaryBtn}
                >
                  {question.enabled ? "Скрыть от учеников" : "Показать ученикам"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const clonedId = duplicateQuestion(question.id);
                    if (clonedId) setExpandedId(clonedId);
                  }}
                  className={secondaryBtn}
                >
                  Сделать копию
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Удалить этот вопрос безвозвратно?")) {
                      deleteQuestion(question.id);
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
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            Ничего не найдено.
          </p>
        )}
      </div>
    </div>
  );
};
