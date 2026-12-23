import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_FACULTIES,
  DEFAULT_QUESTIONS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
} from "./defaultData";
import {
  FacultyConfig,
  QuizOptionConfig,
  QuizQuestionConfig,
  QuizSettingsConfig,
  QuizSubmissionRecord,
  SkillConfig,
  TandaConfigSnapshot,
} from "./types";
import type { OrgId } from "./orgs";
import { OLD_TEXTS } from "./oldTexts";
import { fetchQuestions } from "~shared/lib/api/tandaApi";

const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const reindexOptionLetters = (options: QuizOptionConfig[]): QuizOptionConfig[] =>
  options.map((opt, idx) => ({
    ...opt,
    value: OPTION_LETTERS[idx] || String(idx + 1),
  }));

interface OrgConfig {
  skills: SkillConfig[];
  faculties: FacultyConfig[];
  questions: QuizQuestionConfig[];
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

interface TandaConfigState {
  /** Система, с которой сейчас работают (навыки, направления и вопросы ниже — её) */
  org: OrgId;
  /** Сохранённые данные другой системы */
  configs: Partial<Record<OrgId, OrgConfig>>;
  setOrg: (org: OrgId) => void;
  skills: SkillConfig[];
  faculties: FacultyConfig[];
  questions: QuizQuestionConfig[];
  settings: QuizSettingsConfig;
  submissions: QuizSubmissionRecord[];

  // Skill actions
  addSkill: (skill?: Partial<SkillConfig>) => string;
  updateSkill: (id: string, patch: Partial<SkillConfig>) => void;
  deleteSkill: (id: string) => void;

  // Faculty actions
  addFaculty: (faculty?: Partial<FacultyConfig>) => string;
  updateFaculty: (id: string, patch: Partial<FacultyConfig>) => void;
  deleteFaculty: (id: string) => void;
  moveFaculty: (id: string, direction: "up" | "down") => void;
  setFacultySkillWeight: (
    facultyId: string,
    skillId: string,
    weight: number,
  ) => void;

  // Question & Option actions
  addQuestion: (question?: Partial<QuizQuestionConfig>) => string;
  updateQuestion: (id: string, patch: Partial<QuizQuestionConfig>) => void;
  deleteQuestion: (id: string) => void;
  duplicateQuestion: (id: string) => string | null;
  moveQuestion: (id: string, direction: "up" | "down") => void;
  toggleQuestion: (id: string) => void;

  addOption: (questionId: string) => void;
  updateOption: (
    questionId: string,
    optionId: string,
    patch: Partial<QuizOptionConfig>,
  ) => void;
  deleteOption: (questionId: string, optionId: string) => void;
  setOptionSkillScore: (
    questionId: string,
    optionId: string,
    skillId: string,
    score: number,
  ) => void;

  // Settings & submissions
  updateSettings: (patch: Partial<QuizSettingsConfig>) => void;
  recordSubmission: (
    record: Omit<QuizSubmissionRecord, "id" | "createdAt">,
  ) => void;
  clearSubmissions: () => void;

  // Import / Export / Reset / Sync
  getSnapshot: () => TandaConfigSnapshot;
  importSnapshot: (snapshot: TandaConfigSnapshot) => void;
  resetToDefaults: () => void;
  importQuestionsFromApi: () => Promise<number>;
}

const fresh = (text: string) => OLD_TEXTS[text] ?? text;

const renewTexts = <T extends Pick<TandaConfigState, "skills" | "questions">>(c: T): T => ({
  ...c,
  skills: c.skills.map((s) => ({ ...s, description: fresh(s.description) })),
  questions: c.questions.map((q) => ({
    ...q,
    text: fresh(q.text),
    hint: q.hint && fresh(q.hint),
    options: q.options.map((o) => ({ ...o, text: fresh(o.text) })),
  })),
});

const withNewTexts = (state: TandaConfigState): TandaConfigState => ({
  ...renewTexts(state),
  configs: Object.fromEntries(
    Object.entries(state.configs ?? {}).map(([org, c]) => [org, c && renewTexts(c)]),
  ) as TandaConfigState["configs"],
});

export const useTandaConfigStore = create<TandaConfigState>()(
  persist(
    (set, get) => ({
      org: "comtehno" as OrgId,
      configs: {},
      setOrg: (org) => {
        const s = get();
        if (s.org === org) return;
        const saved = s.configs[org];
        set({
          org,
          configs: {
            ...s.configs,
            [s.org]: {
              skills: s.skills,
              faculties: s.faculties,
              questions: s.questions,
            },
          },
          skills: saved?.skills ?? clone(DEFAULT_SKILLS),
          faculties: saved?.faculties ?? clone(DEFAULT_FACULTIES),
          questions: saved?.questions ?? clone(DEFAULT_QUESTIONS),
        });
      },
      skills: DEFAULT_SKILLS,
      faculties: DEFAULT_FACULTIES,
      questions: DEFAULT_QUESTIONS,
      settings: DEFAULT_SETTINGS,
      submissions: [],

      addSkill: (partial) => {
        const id = makeId("skill");
        const newSkill: SkillConfig = {
          id,
          name: partial?.name || "Новый навык",
          description: partial?.description || "Описание навыка и компетенции",
          color: partial?.color || "#6366F1",
          iconName: partial?.iconName || "Lightbulb",
          backendKey: partial?.backendKey,
        };

        set((state) => ({
          skills: [...state.skills, newSkill],
          faculties: state.faculties.map((f) => ({
            ...f,
            skillWeights: { ...f.skillWeights, [id]: 0 },
          })),
          questions: state.questions.map((q) => ({
            ...q,
            options: q.options.map((o) => ({
              ...o,
              scores: { ...o.scores, [id]: 0 },
            })),
          })),
        }));

        return id;
      },

      updateSkill: (id, patch) => {
        set((state) => ({
          skills: state.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        }));
      },

      deleteSkill: (id) => {
        set((state) => {
          if (state.skills.length <= 1) return state;
          return {
            skills: state.skills.filter((s) => s.id !== id),
            faculties: state.faculties.map((f) => {
              const nextWeights = { ...f.skillWeights };
              delete nextWeights[id];
              return { ...f, skillWeights: nextWeights };
            }),
            questions: state.questions.map((q) => ({
              ...q,
              options: q.options.map((o) => {
                const nextScores = { ...o.scores };
                delete nextScores[id];
                return { ...o, scores: nextScores };
              }),
            })),
          };
        });
      },

      addFaculty: (partial) => {
        const id = makeId("fac");
        const { skills } = get();
        const defaultWeights: Record<string, number> = {};
        skills.forEach((s, idx) => {
          defaultWeights[s.id] = idx === 0 ? 80 : 20;
        });

        const newFaculty: FacultyConfig = {
          id,
          name: partial?.name || "Новый факультет",
          code: partial?.code || "ФАК",
          professions: partial?.professions || ["IT-специалист"],
          skillWeights: partial?.skillWeights || defaultWeights,
          reason:
            partial?.reason ||
            "Ваши сильные навыки отлично соответствуют профилю подготовки на этом факультете.",
          description:
            partial?.description ||
            "Современная образовательная программа с упором на практические проекты и востребованные технологии.",
          image: partial?.image || "/tanda/StrongSides/frontend.png",
          accentColor: partial?.accentColor || "#0D9488",
          duration: partial?.duration || "4 года · Бакалавриат",
          enabled: partial?.enabled ?? true,
        };

        set((state) => ({
          faculties: [...state.faculties, newFaculty],
        }));

        return id;
      },

      updateFaculty: (id, patch) => {
        set((state) => ({
          faculties: state.faculties.map((f) =>
            f.id === id ? { ...f, ...patch } : f,
          ),
        }));
      },

      deleteFaculty: (id) => {
        set((state) => ({
          faculties: state.faculties.filter((f) => f.id !== id),
        }));
      },

      moveFaculty: (id, direction) => {
        set((state) => {
          const idx = state.faculties.findIndex((f) => f.id === id);
          if (idx === -1) return state;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= state.faculties.length) return state;
          const copy = [...state.faculties];
          const [moved] = copy.splice(idx, 1);
          copy.splice(targetIdx, 0, moved);
          return { faculties: copy };
        });
      },

      setFacultySkillWeight: (facultyId, skillId, weight) => {
        const clamped = Math.max(0, Math.min(100, Math.round(weight)));
        set((state) => ({
          faculties: state.faculties.map((f) =>
            f.id === facultyId
              ? {
                  ...f,
                  skillWeights: { ...f.skillWeights, [skillId]: clamped },
                }
              : f,
          ),
        }));
      },

      addQuestion: (partial) => {
        const id = makeId("q");
        const { skills } = get();
        const zeroScores: Record<string, number> = {};
        skills.forEach((s) => {
          zeroScores[s.id] = 0;
        });

        const defaultOptions: QuizOptionConfig[] = ["A", "B", "C"].map(
          (letter, idx) => ({
            id: makeId("opt"),
            value: letter,
            text: `Вариант ответа ${idx + 1}`,
            scores: {
              ...zeroScores,
              ...(skills[idx % skills.length]
                ? { [skills[idx % skills.length].id]: 40 }
                : {}),
            },
          }),
        );

        const newQuestion: QuizQuestionConfig = {
          id,
          text: partial?.text || "Новый вопрос для определения склонностей",
          category: partial?.category || "Профориентация",
          hint:
            partial?.hint ||
            "Выберите вариант, который точнее всего описывает ваши привычные действия.",
          enabled: partial?.enabled ?? true,
          options: partial?.options || defaultOptions,
        };

        set((state) => ({
          questions: [...state.questions, newQuestion],
        }));

        return id;
      },

      updateQuestion: (id, patch) => {
        set((state) => ({
          questions: state.questions.map((q) =>
            q.id === id ? { ...q, ...patch } : q,
          ),
        }));
      },

      deleteQuestion: (id) => {
        set((state) => ({
          questions: state.questions.filter((q) => q.id !== id),
        }));
      },

      duplicateQuestion: (id) => {
        const source = get().questions.find((q) => q.id === id);
        if (!source) return null;
        const newId = makeId("q");
        const cloned: QuizQuestionConfig = {
          ...source,
          id: newId,
          text: `${source.text} (копия)`,
          options: source.options.map((opt) => ({
            ...opt,
            id: makeId("opt"),
            scores: { ...opt.scores },
          })),
        };

        set((state) => {
          const idx = state.questions.findIndex((q) => q.id === id);
          const copy = [...state.questions];
          copy.splice(idx + 1, 0, cloned);
          return { questions: copy };
        });

        return newId;
      },

      moveQuestion: (id, direction) => {
        set((state) => {
          const idx = state.questions.findIndex((q) => q.id === id);
          if (idx === -1) return state;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= state.questions.length) return state;
          const copy = [...state.questions];
          const [moved] = copy.splice(idx, 1);
          copy.splice(targetIdx, 0, moved);
          return { questions: copy };
        });
      },

      toggleQuestion: (id) => {
        set((state) => ({
          questions: state.questions.map((q) =>
            q.id === id ? { ...q, enabled: !q.enabled } : q,
          ),
        }));
      },

      addOption: (questionId) => {
        const { skills } = get();
        const zeroScores: Record<string, number> = {};
        skills.forEach((s) => {
          zeroScores[s.id] = 0;
        });

        set((state) => ({
          questions: state.questions.map((q) => {
            if (q.id !== questionId) return q;
            const nextOptions = reindexOptionLetters([
              ...q.options,
              {
                id: makeId("opt"),
                value: "X",
                text: "Новый вариант ответа",
                scores: zeroScores,
              },
            ]);
            return { ...q, options: nextOptions };
          }),
        }));
      },

      updateOption: (questionId, optionId, patch) => {
        set((state) => ({
          questions: state.questions.map((q) => {
            if (q.id !== questionId) return q;
            return {
              ...q,
              options: q.options.map((o) =>
                o.id === optionId ? { ...o, ...patch } : o,
              ),
            };
          }),
        }));
      },

      deleteOption: (questionId, optionId) => {
        set((state) => ({
          questions: state.questions.map((q) => {
            if (q.id !== questionId || q.options.length <= 2) return q;
            const filtered = q.options.filter((o) => o.id !== optionId);
            return { ...q, options: reindexOptionLetters(filtered) };
          }),
        }));
      },

      setOptionSkillScore: (questionId, optionId, skillId, score) => {
        const safeScore = Number.isFinite(score)
          ? Math.max(-100, Math.min(200, Math.round(score)))
          : 0;
        set((state) => ({
          questions: state.questions.map((q) => {
            if (q.id !== questionId) return q;
            return {
              ...q,
              options: q.options.map((o) =>
                o.id === optionId
                  ? { ...o, scores: { ...o.scores, [skillId]: safeScore } }
                  : o,
              ),
            };
          }),
        }));
      },

      updateSettings: (patch) => {
        set((state) => ({
          settings: { ...state.settings, ...patch },
        }));
      },

      recordSubmission: (record) => {
        const entry: QuizSubmissionRecord = {
          ...record,
          id: makeId("sub"),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          submissions: [entry, ...state.submissions].slice(0, 200),
        }));
      },

      clearSubmissions: () => {
        set({ submissions: [] });
      },

      getSnapshot: () => {
        const { skills, faculties, questions, settings } = get();
        return {
          version: 1,
          skills,
          faculties,
          questions,
          settings,
        };
      },

      importSnapshot: (snapshot) => {
        if (
          !snapshot ||
          !Array.isArray(snapshot.skills) ||
          !Array.isArray(snapshot.faculties) ||
          !Array.isArray(snapshot.questions)
        ) {
          throw new Error("Некорректный формат файла конфигурации");
        }
        set({
          skills: snapshot.skills,
          faculties: snapshot.faculties,
          questions: snapshot.questions,
          settings: { ...DEFAULT_SETTINGS, ...(snapshot.settings || {}) },
        });
      },

      resetToDefaults: () => {
        set({
          skills: DEFAULT_SKILLS,
          faculties: DEFAULT_FACULTIES,
          questions: DEFAULT_QUESTIONS,
          settings: DEFAULT_SETTINGS,
        });
      },

      importQuestionsFromApi: async () => {
        const apiQuestions = await fetchQuestions();
        const { skills } = get();
        const backendToSkillId: Record<string, string> = {};
        skills.forEach((s, index) => {
          const key = s.backendKey || `skill${index + 1}`;
          backendToSkillId[key] = s.id;
        });

        const mapped: QuizQuestionConfig[] = apiQuestions.map((aq, idx) => ({
          id: `api-q-${idx + 1}`,
          text: aq.text,
          category: "Из базы сервера",
          hint: "Выберите вариант ответа, который ближе всего к вашему стилю действий.",
          enabled: true,
          options: reindexOptionLetters(
            aq.options.map((opt) => {
              const scores: Record<string, number> = {};
              skills.forEach((s) => {
                scores[s.id] = 0;
              });
              (["skill1", "skill2", "skill3", "skill4", "skill5", "skill6"] as const).forEach(
                (bKey) => {
                  const sId = backendToSkillId[bKey];
                  if (sId) {
                    scores[sId] = Number(opt[bKey] || 0);
                  }
                },
              );
              return {
                id: makeId("opt"),
                value: opt.value,
                text: opt.text,
                scores,
              };
            }),
          ),
        }));

        set({ questions: mapped });
        return mapped.length;
      },
    }),
    {
      name: "tanda-admin-store-v1",
      version: 5,
      // v2: вместо прежних шести факультетов — настоящие направления Комтехно
      // v5: вопросы и навыки переписаны простым языком
      migrate: (persisted, version) => {
        const state = withNewTexts(persisted as TandaConfigState);
        if (version >= 4) return state;
        if (version === 3) return { ...state, org: "comtehno" as OrgId, configs: {} };
        if (version === 2) {
          // v3: рисунки направлений заменены фотографиями
          return {
            ...state, org: "comtehno" as OrgId, configs: {},
            faculties: state.faculties.map((f) => {
              const def = DEFAULT_FACULTIES.find((d) => d.id === f.id);
              return def && f.image.startsWith("/tanda/faculty/")
                ? { ...f, image: def.image }
                : f;
            }),
          };
        }
        return {
          ...state,
          org: "comtehno" as OrgId,
          configs: {},
          faculties: DEFAULT_FACULTIES,
          settings: {
            ...state.settings,
            showLeadForm: true,
            allowSkipLeadForm: false,
          },
        };
      },
    },
  ),
);
