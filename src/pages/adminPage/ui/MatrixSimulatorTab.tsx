import React, { useState } from "react";
import {
  calculateFacultyMatches,
  useTandaConfigStore,
} from "~entities/tanda-config";
import { Meter } from "~shared/ui/motion";
import { Panel } from "./kit";
import { secondaryBtn, primaryBtn } from "./styles";

/** Пять ступеней одного цвета: чем насыщеннее клетка, тем важнее навык */
const HEAT = [0, 8, 20, 40, 100];
const level = (w: number) =>
  w <= 0 ? 0 : w <= 25 ? 1 : w <= 50 ? 2 : w < 75 ? 3 : 4;
const heat = (w: number): React.CSSProperties => ({
  backgroundColor: `color-mix(in oklab, var(--color-brand-600) ${HEAT[level(w)]}%, var(--field-bg))`,
  color: level(w) === 4 ? "#ffffff" : "var(--color-slate-900)",
});

export const MatrixSimulatorTab: React.FC = () => {
  const skills = useTandaConfigStore((s) => s.skills);
  const faculties = useTandaConfigStore((s) => s.faculties);
  const questions = useTandaConfigStore((s) => s.questions);
  const setFacultySkillWeight = useTandaConfigStore(
    (s) => s.setFacultySkillWeight,
  );

  const [preset, setPreset] = useState<number | null>(null);
  // Баллы пробного ученика по skillId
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

  const applyPreset = (focus: number) => {
    setPreset(focus);
    setSimScores(
      Object.fromEntries(
        skills.map((s, i) => [
          s.id,
          i === focus ? 280 : i === (focus + 1) % skills.length ? 150 : 40,
        ]),
      ),
    );
  };

  return (
    <div className="space-y-6">
      <Panel
        title="Веса направлений"
        hint="От 0 до 100. Чем сильнее закрашена клетка, тем важнее навык для направления. Чтобы изменить, нажмите на число."
      >
        <p className="mb-2 text-sm text-slate-600 sm:hidden">Таблицу можно листать вбок.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] sm:min-w-[760px] border-separate border-spacing-1 text-sm">
            <thead>
              <tr className="text-slate-900">
                <th className="sticky left-0 bg-white py-2 pr-3 text-left font-bold">
                  Направление
                </th>
                {skills.map((s) => (
                  <th key={s.id} className="w-24 px-1 py-2 text-center align-bottom text-[11px] font-bold leading-tight sm:text-xs">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {faculties.map((fac) => (
                <tr key={fac.id} className="group">
                  <th className="sticky left-0 w-16 min-w-16 max-w-16 bg-white py-1 pr-2 text-left text-xs font-semibold leading-snug sm:w-auto sm:min-w-32 sm:pr-3 sm:text-sm text-slate-900 group-focus-within:text-brand-700 group-hover:text-brand-700 sm:max-w-72">
                    {fac.code && (
                      <span className="block font-display text-sm font-bold sm:hidden">{fac.code}</span>
                    )}
                    <span className={`${fac.code ? "sr-only sm:not-sr-only" : "line-clamp-2"} sm:font-semibold`}>{fac.name}</span>
                    {fac.code && (
                      <span className="ml-1.5 hidden text-xs font-normal text-slate-600 sm:inline">{fac.code}</span>
                    )}
                  </th>
                  {skills.map((skill) => {
                    const weight = Math.max(0, fac.skillWeights[skill.id] || 0);
                    return (
                      <td key={skill.id} className="p-0">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={5}
                          value={weight}
                          aria-label={`${fac.name}: ${skill.name}`}
                          title={`${fac.name}: ${skill.name}`}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) =>
                            setFacultySkillWeight(
                              fac.id,
                              skill.id,
                              Number(e.target.value || 0),
                            )
                          }
                          style={heat(weight)}
                          className="h-12 w-full cursor-pointer rounded-md border border-slate-200 text-center font-display text-base font-bold tabular-nums [appearance:textfield] hover:border-slate-900 focus:outline-none focus:ring-2 focus:ring-sun-400 [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="Проверка расчёта"
        hint="Задайте баллы пробному ученику и посмотрите, какое направление выйдет первым."
      >
        <p className="mb-2 text-sm font-semibold text-slate-800">Быстро: ученик, у которого сильнее всего</p>
        <div className="mb-6 flex flex-wrap gap-2">
          {skills.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={preset === i}
              onClick={() => applyPreset(i)}
              className={preset === i ? primaryBtn : secondaryBtn}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="min-w-0 space-y-4">
            <p className="font-display font-bold text-slate-900">Баллы ученика</p>
            {skills.map((skill) => {
              const value = simScores[skill.id] ?? 0;
              return (
                <label key={skill.id} className="block text-sm text-slate-900">
                  <span className="flex justify-between gap-3 font-semibold">
                    {skill.name}
                    <span className="font-display tabular-nums">{value}</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={400}
                    step={10}
                    value={value}
                    onChange={(e) => {
                      setPreset(null);
                      setSimScores((prev) => ({
                        ...prev,
                        [skill.id]: Number(e.target.value),
                      }));
                    }}
                    className="mt-1 h-6 w-full cursor-pointer accent-brand-600"
                  />
                </label>
              );
            })}
          </div>
          <div className="min-w-0">
            <p className="mb-3 font-display font-bold text-slate-900">Что выйдет у него в результате</p>
            <ol className="space-y-2">
              {matches.map((m, i) => (
                <li
                  key={m.faculty.id}
                  className={`rounded-lg border px-3 py-2 ${
                    i === 0 ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600" : "border-slate-200"
                  }`}
                >
                  <div className="flex justify-between gap-3 text-sm">
                    <span className={`min-w-0 text-slate-900 ${i === 0 ? "font-bold" : ""}`}>
                      {i + 1}. {m.faculty.name}
                    </span>
                    <span className="font-display font-bold tabular-nums text-slate-900">
                      {m.matchPercent}%
                    </span>
                  </div>
                  <Meter value={m.matchPercent} className="mt-1.5 h-2" />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Panel>
    </div>
  );
};
