export interface Task {
  id: string;
  text: string;
  createdAt: number;
}

export type WorkMode =
  | { type: 'free' }
  | { type: 'estimate'; estimatedMinutes: number }
  | { type: 'pomodoro'; blockMinutes: number; blockNumber: number };

export interface DailyStats {
  date: string;        // YYYY-MM-DD
  goal: number | null;
  completed: number;
}

export interface AppState {
  currentTask: {
    text: string;
    startedAt: number;
    workMode: WorkMode;
  } | null;
  queue: Task[];
  completedCount: number;
  daily: DailyStats;
}

export type AppView = 'task' | 'idle' | 'pickNext';
