import type { AppState, DailyStats } from './types';

const KEY = 'onething_state';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function freshDaily(): DailyStats {
  return { date: todayStr(), goal: null, completed: 0 };
}

const defaultState: AppState = {
  currentTask: null,
  queue: [],
  completedCount: 0,
  daily: freshDaily(),
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState;
    const p = JSON.parse(raw);

    // Migrate currentTask — add missing workMode from older saves
    let currentTask: AppState['currentTask'] = null;
    if (p.currentTask && typeof p.currentTask === 'object' && p.currentTask.text) {
      currentTask = {
        text: p.currentTask.text,
        startedAt: p.currentTask.startedAt ?? Date.now(),
        workMode: p.currentTask.workMode ?? { type: 'free' },
      };
    }

    // Reset daily if it's a new day or missing
    const daily: DailyStats = (p.daily && p.daily.date === todayStr())
      ? { date: p.daily.date, goal: p.daily.goal ?? null, completed: p.daily.completed ?? 0 }
      : freshDaily();

    return {
      currentTask,
      queue: Array.isArray(p.queue) ? p.queue : [],
      completedCount: p.completedCount ?? 0,
      daily,
    };
  } catch {
    return defaultState;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // quota exceeded
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
