export type DimensionKey = string;
export type PersonalityId = string;
export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface Dimension {
  id: DimensionKey;
  short: string;
  name: string;
  description: string;
  highScoreBehavior?: string;
  lowScoreBehavior?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  themeColor: string;
}

export interface Personality {
  id: PersonalityId;
  code: string;
  displayName: string;
  sourceFile: string;
  typeName: string;
  categoryId: string;
  rarity?: string;
  slogan: string;
  summary: string;
  tags: string[];
  keywords: string[];
  strengths: string[];
  growthAdvice: string[];
  universityLife: string[];
  majorDirections: string[];
  dimensionProfile: Record<DimensionKey, number>;
  radar: Record<DimensionKey, number>;
  assets?: Partial<Record<'svg' | 'transparentPng' | 'cardCover' | 'resultHero' | 'sound', string>>;
}

export interface QuestionOption {
  key: OptionKey;
  text: string;
  description?: string;
  dimensionDelta: Partial<Record<DimensionKey, number>>;
  personalityDelta: Partial<Record<PersonalityId, number>>;
}

export interface Question {
  id: string;
  type: 'single_choice';
  scene: string;
  title: string;
  subtitle?: string;
  options: QuestionOption[];
}

export interface AbtiConfig {
  meta: Record<string, unknown>;
  product: {
    name: string;
    systemName: string;
    fullName: string;
    positioning: string;
    coreCopy: string;
  };
  styleGuide: {
    colors: Record<string, string>;
  };
  dimensions: Dimension[];
  categories: Category[];
  personalities: Personality[];
  questions: Question[];
  scoring: {
    thresholds?: {
      clearMatchGap?: number;
      showSimilarTypesCount?: number;
    };
  };
  resultTemplate?: Record<string, unknown>;
  ui: {
    routes: Array<{ path: string; name: string; component: string }>;
    pages: Record<string, unknown>;
  };
}

export interface Answer {
  questionId: string;
  optionKey: OptionKey;
}

export interface ScoreResult {
  id: string;
  primaryPersonalityId: PersonalityId;
  similarPersonalityIds: PersonalityId[];
  dimensionScores: Record<DimensionKey, number>;
  normalizedDimensionScores: Record<DimensionKey, number>;
  personalityScores: Record<PersonalityId, number>;
  answers: Answer[];
  createdAt: string;
}

export interface AbtiSessionState {
  sessionId: string;
  startedAt: string;
  updatedAt: string;
  currentQuestionIndex: number;
  answers: Answer[];
  result?: ScoreResult;
}
