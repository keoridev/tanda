export interface SkillConfig {
  id: string;
  /** Legacy backend field key if mapped (e.g. "skill1".."skill6") */
  backendKey?: string;
  name: string;
  description: string;
  color: string;
  iconName: string;
}

export interface FacultyConfig {
  id: string;
  name: string;
  code: string;
  /** Careers / roles graduates can pursue */
  professions: string[];
  /**
   * Affinity weights (0..100) per skillId showing how strongly this faculty
   * relies on each skill ("на какой навык больше лежит какой факультет")
   */
  skillWeights: Record<string, number>;
  reason: string;
  description: string;
  image: string;
  accentColor: string;
  duration: string;
  enabled: boolean;
}

export interface QuizOptionConfig {
  id: string;
  value: string;
  text: string;
  /** Points awarded per skillId (can be positive, 0, or negative) */
  scores: Record<string, number>;
}

export interface QuizQuestionConfig {
  id: string;
  text: string;
  category: string;
  hint: string;
  enabled: boolean;
  options: QuizOptionConfig[];
}

export interface QuizSettingsConfig {
  title: string;
  subtitle: string;
  showLeadForm: boolean;
  allowSkipLeadForm: boolean;
  autoAdvanceDefault: boolean;
  autoAdvanceDelayMs: number;
  topFacultiesCount: number;
  adminPin: string;
}

export interface QuizSubmissionRecord {
  id: string;
  createdAt: string;
  fullName?: string;
  email?: string;
  phone?: string;
  topFacultyName: string;
  topMatchPercent: number;
  skillScores: Record<string, number>;
}

export interface SkillContribution {
  skillId: string;
  skillName: string;
  color: string;
  weight: number;
  weightSharePercent: number;
  userSkillPercent: number;
  contributionPercent: number;
}

export interface FacultyMatchResult {
  faculty: FacultyConfig;
  matchPercent: number;
  rawWeightedScore: number;
  dominantSkill: SkillConfig | null;
  contributions: SkillContribution[];
}

export interface TandaConfigSnapshot {
  version: number;
  skills: SkillConfig[];
  faculties: FacultyConfig[];
  questions: QuizQuestionConfig[];
  settings: QuizSettingsConfig;
}
