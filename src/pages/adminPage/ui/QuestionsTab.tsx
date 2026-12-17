import { X } from "lucide-react";
import React, { useState } from "react";
import {
  calculateMaxPossiblePerSkill,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { Field, Row } from "./kit";
import {
  dangerBtn,
  inputCls,
  linkBtn,
  primaryBtn,
  secondaryBtn,
} from "./styles";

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
          Добавить вопрос
        </button>
      </div>

      <details>
        <summary className="cursor-pointer text-xs text-slate-500">
          Включено {questions.filter((q) => q.enabled).length} из{" "}
          {questions.length}. Максимум баллов по навыкам
        </summary>
        <p className="mt-2 text-sm text-slate-600">
          {skills
            .map((s) => `${s.name}: ${maxPerSkill[s.id] || 0}`)
            .join(" · ")}
        </p>
      </details>

      <div className="border-t border-slate-100">
        {filtered.map((question) => {
          const index = questions.findIndex((q) => q.id === question.id);
          const open = expandedId === question.id;
          return (
            <Row
              key={question.id}
              open={open}
              onToggle={() => setExpandedId(open ? null : question.id)}
              muted={!question.enabled}
              title={`${index + 1}. ${question.text}`}
              meta={question.enabled ? question.category : "скрыт"}
            >
              <Field label="Вопрос">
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

              {question.options.map((opt) => (
                <div key={opt.id} className="rounded-lg bg-slate-50 p-3">
                  <div className="flex items-center gap-2">
                    <span className="w-5 shrink-0 text-sm font-semibold text-slate-500">
                      {opt.value}
                    </span>
                    <input
                      value={opt.text}
                      onChange={(e) =>
                        updateOption(question.id, opt.id, {
                          text: e.target.value,
                        })
                      }
                      aria-label={`Вариант ${opt.value}`}
                      className={inputCls}
                    />
                    {question.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => deleteOption(question.id, opt.id)}
                        aria-label={`Удалить вариант ${opt.value}`}
                        className={linkBtn}
                      >
                        <X aria-hidden="true" className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {skills.map((skill) => {
                      const val = Number(opt.scores[skill.id] || 0);
                      return (
                        <label key={skill.id} className="block min-w-0">
                          <span
                            className="block truncate text-[11px] text-slate-500"
                            title={skill.name}
                          >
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
                            className={`w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm focus:border-brand-600 focus:outline-none ${
                              val === 0
                                ? "text-slate-300"
                                : "font-semibold text-slate-900"
                            }`}
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <button
                  type="button"
                  onClick={() => addOption(question.id)}
                  className={secondaryBtn}
                >
                  Добавить вариант
                </button>
                <span className="flex-1" />
                <button
                  type="button"
                  onClick={() => moveQuestion(question.id, "up")}
                  disabled={index === 0}
                  className={linkBtn}
                >
                  Выше
                </button>
                <button
                  type="button"
                  onClick={() => moveQuestion(question.id, "down")}
                  disabled={index === questions.length - 1}
                  className={linkBtn}
                >
                  Ниже
                </button>
                <button
                  type="button"
                  onClick={() => toggleQuestion(question.id)}
                  className={linkBtn}
                >
                  {question.enabled ? "Скрыть" : "Показать"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const clonedId = duplicateQuestion(question.id);
                    if (clonedId) setExpandedId(clonedId);
                  }}
                  className={linkBtn}
                >
                  Копия
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Удалить этот вопрос безвозвратно?")) {
                      deleteQuestion(question.id);
                    }
                  }}
                  className={dangerBtn}
                >
                  Удалить
                </button>
              </div>
            </Row>
          );
        })}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-400">
            Ничего не найдено.
          </p>
        )}
      </div>
    </div>
  );
};
