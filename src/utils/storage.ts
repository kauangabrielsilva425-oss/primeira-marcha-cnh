import { ProgressState } from '../types';

const STORAGE_KEY = 'primeira_marcha_cnh_v1';

const DEFAULT_PROGRESS: ProgressState = {
  history: [],
  wrongQuestionIds: [],
  masteredTrapIds: [],
  completedSprintIds: [],
  daysUntilExam: 4,
};

export function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      wrongQuestionIds: Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : [],
      masteredTrapIds: Array.isArray(parsed.masteredTrapIds) ? parsed.masteredTrapIds : [],
      completedSprintIds: Array.isArray(parsed.completedSprintIds) ? parsed.completedSprintIds : [],
      daysUntilExam:
        typeof parsed.daysUntilExam === 'number' && parsed.daysUntilExam >= 1
          ? parsed.daysUntilExam
          : 4,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
