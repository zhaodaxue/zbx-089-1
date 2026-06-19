import { create } from 'zustand';
import type { TaskSlot, Period } from '@/types';
import { validateConflicts } from '@/core/conflictValidator';
import type { Conflict } from '@/types';
import { addDays, getMondayOf, toISODate } from '@/utils/dateUtils';

const STORAGE_KEY = 'soy-sauce-scheduler-state-v1';

interface SelectedCell {
  tankId: number;
  date: string;
  period: Period;
  existingTaskId?: string;
}

interface SaveResult {
  ok: boolean;
  reason?: string;
}

interface AppState {
  currentWeekStart: string;
  tasks: TaskSlot[];
  selectedCell: SelectedCell | null;
  highlightedTaskIds: string[];
  conflicts: Conflict[];

  setWeek: (d: Date) => void;
  addTask: (t: Omit<TaskSlot, 'id'>) => SaveResult;
  updateTask: (t: TaskSlot) => SaveResult;
  deleteTask: (id: string) => void;
  selectCell: (cell: SelectedCell | null) => void;
  highlightTasks: (ids: string[]) => void;
  clearHighlight: () => void;
  hydrate: () => void;
}

function genId(): string {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function recomputeConflicts(tasks: TaskSlot[], weekStartISO: string): Conflict[] {
  const start = weekStartISO;
  const end = toISODate(addDays(fromISOString(weekStartISO), 6));
  const weekTasks = tasks.filter((t) => t.date >= start && t.date <= end);
  return validateConflicts(weekTasks);
}

function fromISOString(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function persistState(state: Partial<AppState>): void {
  try {
    const data = {
      currentWeekStart: state.currentWeekStart,
      tasks: state.tasks,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

function loadState(): { currentWeekStart?: string; tasks?: TaskSlot[] } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  currentWeekStart: toISODate(getMondayOf(new Date())),
  tasks: [],
  selectedCell: null,
  highlightedTaskIds: [],
  conflicts: [],

  setWeek: (d) => {
    const iso = toISODate(getMondayOf(d));
    const state = get();
    const conflicts = recomputeConflicts(state.tasks, iso);
    set({ currentWeekStart: iso, conflicts });
    persistState({ ...state, currentWeekStart: iso });
  },

  addTask: (t) => {
    const state = get();
    const occupied = state.tasks.find(
      (x) => x.tankId === t.tankId && x.date === t.date && x.period === t.period,
    );
    if (occupied) {
      const periodLabel = t.period === 'AM' ? '上午' : '下午';
      return {
        ok: false,
        reason: `第 ${t.tankId} 号缸 ${t.date} ${periodLabel} 已由「${occupied.owner}」安排，请选择其他时段或日期。`,
      };
    }
    const task: TaskSlot = { ...t, id: genId() };
    const tasks = [...state.tasks, task];
    set({
      tasks,
      conflicts: recomputeConflicts(tasks, state.currentWeekStart),
      selectedCell: null,
    });
    persistState(get());
    return { ok: true };
  },

  updateTask: (t) => {
    const state = get();
    const occupied = state.tasks.find(
      (x) =>
        x.id !== t.id &&
        x.tankId === t.tankId &&
        x.date === t.date &&
        x.period === t.period,
    );
    if (occupied) {
      const periodLabel = t.period === 'AM' ? '上午' : '下午';
      return {
        ok: false,
        reason: `第 ${t.tankId} 号缸 ${t.date} ${periodLabel} 已由「${occupied.owner}」安排，请选择其他时段或日期。`,
      };
    }
    const tasks = state.tasks.map((x) => (x.id === t.id ? t : x));
    set({
      tasks,
      conflicts: recomputeConflicts(tasks, state.currentWeekStart),
      selectedCell: null,
    });
    persistState(get());
    return { ok: true };
  },

  deleteTask: (id) => {
    const state = get();
    const tasks = state.tasks.filter((x) => x.id !== id);
    set({
      tasks,
      conflicts: recomputeConflicts(tasks, state.currentWeekStart),
      selectedCell: null,
    });
    persistState(get());
  },

  selectCell: (cell) => set({ selectedCell: cell }),

  highlightTasks: (ids) => set({ highlightedTaskIds: ids }),

  clearHighlight: () => set({ highlightedTaskIds: [] }),

  hydrate: () => {
    const saved = loadState();
    if (saved) {
      const tasks = saved.tasks ?? [];
      const weekStart = saved.currentWeekStart ?? toISODate(getMondayOf(new Date()));
      set({
        currentWeekStart: weekStart,
        tasks,
        conflicts: recomputeConflicts(tasks, weekStart),
      });
    } else {
      set({ conflicts: [] });
    }
  },
}));
