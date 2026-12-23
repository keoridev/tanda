import {
  FacultyConfig,
  FacultyMatchResult,
  QuizQuestionConfig,
  SkillConfig,
  SkillContribution,
} from "./types";

/**
 * Resolves raw scores dictionary (which may be keyed by skill.id OR skill.name
 * for backwards compatibility with saved localStorage results) into a clean
 * map keyed by skill.id, and also returns a map keyed by skill.name.
 */
export function normalizeSkillScoresMap(
  skills: SkillConfig[],
  inputScores: Record<string, number> | null | undefined,
): {
  byId: Record<string, number>;
  byName: Record<string, number>;
} {
  const byId: Record<string, number> = {};
  const byName: Record<string, number> = {};

  skills.forEach((skill) => {
    const valFromId = inputScores?.[skill.id];
    const valFromName = inputScores?.[skill.name];
    const valFromBackend = skill.backendKey
      ? inputScores?.[skill.backendKey]
      : undefined;

    const raw =
      typeof valFromId === "number"
        ? valFromId
        : typeof valFromName === "number"
          ? valFromName
          : typeof valFromBackend === "number"
            ? valFromBackend
            : 0;

    byId[skill.id] = raw;
    byName[skill.name] = raw;
  });

  return { byId, byName };
}

/**
 * Deterministically computes skill scores from question answers (questionId -> optionValue).
 * Eliminates double-counting on "Back" navigation and stale-closure bugs.
 */
export function calculateSkillScoresFromAnswers(
  questions: QuizQuestionConfig[],
  skills: SkillConfig[],
  answers: Record<string, string>,
): {
  byId: Record<string, number>;
  byName: Record<string, number>;
} {
  const byId: Record<string, number> = {};
  skills.forEach((s) => {
    byId[s.id] = 0;
  });

  questions.forEach((q) => {
    if (!q.enabled) return;
    const chosenValue = answers[q.id];
    if (!chosenValue) return;
    const opt = q.options.find((o) => o.value === chosenValue);
    if (!opt) return;

    skills.forEach((s) => {
      const delta = Number(opt.scores[s.id] || 0);
      byId[s.id] = (byId[s.id] || 0) + delta;
    });
  });

  const byName: Record<string, number> = {};
  skills.forEach((s) => {
    byName[s.name] = byId[s.id] || 0;
  });

  return { byId, byName };
}

/**
 * Computes the maximum achievable positive score per skill across enabled questions.
 */
export function calculateMaxPossiblePerSkill(
  questions: QuizQuestionConfig[],
  skills: SkillConfig[],
): Record<string, number> {
  const maxById: Record<string, number> = {};
  skills.forEach((s) => {
    maxById[s.id] = 0;
  });

  questions.forEach((q) => {
    if (!q.enabled || q.options.length === 0) return;
    skills.forEach((s) => {
      const bestInQuestion = Math.max(
        0,
        ...q.options.map((o) => Number(o.scores[s.id] || 0)),
      );
      maxById[s.id] += bestInQuestion;
    });
  });

  return maxById;
}

/**
 * Уровень каждого навыка ученика (0..1). Единственный источник цифр:
 * его показывает страница результата и по нему считается совпадение.
 */
export function calculateSkillLevels(
  skills: SkillConfig[],
  questions: QuizQuestionConfig[],
  inputScores: Record<string, number> | null | undefined,
): Record<string, number> {
  const { byId } = normalizeSkillScoresMap(skills, inputScores);
  const maxPossible = calculateMaxPossiblePerSkill(questions, skills);

  const clampedById: Record<string, number> = {};
  let peakStudentScore = 0;
  skills.forEach((s) => {
    const clamped = Math.max(0, byId[s.id] || 0);
    clampedById[s.id] = clamped;
    if (clamped > peakStudentScore) {
      peakStudentScore = clamped;
    }
  });

  // Normalized skill strength (0..1) combining absolute mastery and personal profile peak
  const effectiveSkillById: Record<string, number> = {};
  skills.forEach((s) => {
    const clamped = clampedById[s.id];
    if (peakStudentScore === 0) {
      effectiveSkillById[s.id] = 0;
      return;
    }
    const maxForSkill = maxPossible[s.id] || 0;
    const relativeToPeak = clamped / peakStudentScore;
    const masteryRatio =
      maxForSkill > 0
        ? Math.min(1, clamped / (maxForSkill * 0.65))
        : relativeToPeak;

    effectiveSkillById[s.id] = Math.min(
      1,
      0.45 * masteryRatio + 0.55 * relativeToPeak,
    );
  });

  return effectiveSkillById;
}

/**
 * Computes faculty affinity matches ("на какой навык больше лежит какой факультет")
 * sorted from highest match to lowest.
 */
export function calculateFacultyMatches(
  faculties: FacultyConfig[],
  skills: SkillConfig[],
  questions: QuizQuestionConfig[],
  inputScores: Record<string, number> | null | undefined,
): FacultyMatchResult[] {
  const { byId } = normalizeSkillScoresMap(skills, inputScores);
  const effectiveSkillById = calculateSkillLevels(skills, questions, inputScores);
  const hasScores = Object.values(effectiveSkillById).some((v) => v > 0);

  const enabledFaculties = faculties.filter((f) => f.enabled !== false);

  const results: FacultyMatchResult[] = enabledFaculties.map((faculty) => {
    let totalWeight = 0;
    let weightedSum = 0;
    let rawWeightedScore = 0;
    let bestWeight = -1;
    let dominantSkill: SkillConfig | null = null;

    skills.forEach((skill) => {
      const w = Math.max(0, Number(faculty.skillWeights[skill.id] || 0));
      totalWeight += w;
      if (w > bestWeight && w > 0) {
        bestWeight = w;
        dominantSkill = skill;
      }
    });

    const contributions: SkillContribution[] = skills
      .map((skill) => {
        const w = Math.max(0, Number(faculty.skillWeights[skill.id] || 0));
        const eff = effectiveSkillById[skill.id] || 0;
        weightedSum += w * eff;
        rawWeightedScore += w * Math.max(0, byId[skill.id] || 0);

        const weightSharePercent =
          totalWeight > 0 ? Math.round((w / totalWeight) * 100) : 0;
        const userSkillPercent = Math.round(eff * 100);
        const contributionPercent =
          totalWeight > 0 ? Math.round(((w * eff) / totalWeight) * 100) : 0;

        return {
          skillId: skill.id,
          skillName: skill.name,
          color: skill.color,
          weight: w,
          weightSharePercent,
          userSkillPercent,
          contributionPercent,
        };
      })
      .filter((c) => c.weight > 0)
      .sort((a, b) => b.weight - a.weight);

    const matchPercent =
      totalWeight > 0 && hasScores
        ? Math.min(100, Math.max(0, Math.round((weightedSum / totalWeight) * 100)))
        : 0;

    return {
      faculty,
      matchPercent,
      rawWeightedScore,
      dominantSkill,
      contributions,
    };
  });

  return results.sort((a, b) => {
    if (b.matchPercent !== a.matchPercent) {
      return b.matchPercent - a.matchPercent;
    }
    return b.rawWeightedScore - a.rawWeightedScore;
  });
}
