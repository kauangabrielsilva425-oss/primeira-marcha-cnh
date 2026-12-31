export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type Difficulty = 'FÁCIL' | 'INTERMEDIÁRIO' | 'DIFÍCIL';

export interface Question {
  id: string;
  simulado: number;
  number: number;
  topic: string;
  difficulty: Difficulty;
  stem: string;
  options: Record<OptionKey, string>;
  answer: OptionKey;
  comment: string;
  signCode?: string;
}

export interface Simulado {
  id: number;
  title: string;
  questions: Question[];
}

export interface Pegadinha {
  id: number;
  category: string;
  title: string;
  trap: string;
  rule: string;
  ref: string;
}

export interface Macete {
  id: number;
  group: string;
  title: string;
  tip: string;
  ref: string;
}

export interface PegadinhasData {
  pegadinhas: Pegadinha[];
  macetes: Macete[];
}

export type ExamMode = 'official' | 'training';

export interface ExamResult {
  id: string;
  title: string;
  simuladoId?: number;
  mode: ExamMode;
  total: number;
  correct: number;
  passed: boolean;
  durationSeconds: number;
  completedAt: string;
  answers: Record<string, OptionKey>;
  topicBreakdown: Array<{
    topic: string;
    total: number;
    correct: number;
  }>;
}

export interface ProgressState {
  history: ExamResult[];
  wrongQuestionIds: string[];
  masteredTrapIds: number[];
  completedSprintIds: string[];
  daysUntilExam: number;
}

export interface PlacaInfo {
  code: string;
  name: string;
  category: 'Regulamentação' | 'Advertência' | 'Indicação';
  image: string;
}

export type ActiveTab = 'cockpit' | 'simulados' | 'placas' | 'pegadinhas' | 'sprint';
