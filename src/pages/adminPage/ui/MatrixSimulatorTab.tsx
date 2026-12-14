import React, { useState } from "react";
import {
  calculateFacultyMatches,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { linkBtn } from "./styles";

export const MatrixSimulatorTab: React.FC = () => {
  const skills = useTandaConfigStore((s) => s.skills);
  const faculties = useTandaConfigStore((s) => s.faculties);
  const questions = useTandaConfigStore((s) => s.questions);
  const setFacultySkillWeight = useTandaConfigStore(
    (s) => s.setFacultySkillWeight,
  );

  // Баллы пробного студента по skillId
  const [simScores, setSimScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      skills.map((s, i) => [s.id, i === 0 ? 220 : i === 1 ? 160 : 80]),
    ),
  );

  const matches = calculateFacultyMatches(
    faculties,
    skills,
    questions,
    simScores,
  );

  const applyPreset = (focus: number) =>
    setSimScores(
      Object.fromEntries(
        skills.map((s, i) => [
          s.id,
          i === focus ? 280 : i === (focus + 1) % skills.length ? 150 : 40,
        ]),
      ),
    );

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-sm font-semibold text-gray-900">Веса факультетов</h2>
        <p className="mb-3 text-xs text-gray-500">
          От 0 до 100. Жирным выделен главный навык факультета.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs text-gray-500">
                <th className="py-2 pr-3 text-left font-normal">Факультет</th>
                {skills.map((s) => (
                  <th key={s.id} className="px-1 py-2 text-center font-normal">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {faculties.map((fac) => {
                const top = Math.max(
                  0,
                  ...skills.map((s) => fac.skillWeights[s.id] || 0),
                );
                return (
                  <tr key={fac.id} className="border-b border-gray-100">
                    <th
                      className="py-2 pr-3 text-left font-normal text-gray-900"
                      title={fac.name}
                    >
                      {fac.code || fac.name}
                    </th>
                    {skills.map((skill) => {
                      const weight = Math.max(
                        0,
                        fac.skillWeights[skill.id] || 0,
                      );
                      return (
                        <td key={skill.id} className="px-1 py-1 text-center">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={5}
                            value={weight}
                            aria-label={`${fac.name}: ${skill.name}`}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) =>
                              setFacultySkillWeight(
                                fac.id,
                                skill.id,
                                Number(e.target.value || 0),
                              )
                            }
                            className={`w-14 rounded-md border border-transparent py-1 text-center hover:border-gray-200 focus:border-brand-600 focus:outline-none ${
                              weight > 0 && weight === top
                                ? "bg-teal-50 font-bold text-brand-600"
                                : "text-gray-600"
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-900">Проверка расчёта</h2>
        <p className="mb-3 text-xs text-gray-500">
          Задайте баллы пробному студенту и посмотрите, какой факультет выйдет
          первым. Нажмите на навык, чтобы сделать его ведущим.
        </p>
        <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1">
          {skills.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => applyPreset(i)}
              className={`${linkBtn} underline`}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          <div className="space-y-2">
            {skills.map((skill) => {
              const value = simScores[skill.id] ?? 0;
              return (
                <label
                  key={skill.id}
                  className="flex items-center gap-3 text-sm text-gray-700"
                >
                  <span className="w-32 shrink-0 truncate">{skill.name}</span>
                  <input
                    type="range"
                    min={0}
                    max={400}
                    step={10}
                    value={value}
                    onChange={(e) =>
                      setSimScores((prev) => ({
                        ...prev,
                        [skill.id]: Number(e.target.value),
                      }))
                    }
                    className="min-w-0 flex-1 cursor-pointer accent-brand-600"
                  />
                  <span className="w-9 shrink-0 text-right tabular-nums">
                    {value}
                  </span>
                </label>
              );
            })}
          </div>
          <ol className="space-y-2">
            {matches.map((m, i) => (
              <li
                key={m.faculty.id}
                className={`flex justify-between gap-3 text-sm ${
                  i === 0 ? "font-semibold text-brand-600" : "text-gray-700"
                }`}
              >
                <span className="min-w-0 truncate">
                  {i + 1}. {m.faculty.name}
                </span>
                <span className="tabular-nums">{m.matchPercent}%</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
