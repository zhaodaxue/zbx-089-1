import type { TaskSlot, RenderCell } from '@/types';
import { TOTAL_TANKS, DAYS_PER_WEEK } from '@/types';
import { addDays, isSameDay, toISODate } from '@/utils/dateUtils';

export function buildRenderMatrix(
  weekStart: Date,
  tasks: TaskSlot[],
  today: Date = new Date(),
): RenderCell[][] {
  const weekDates: string[] = [];
  for (let i = 0; i < DAYS_PER_WEEK; i++) {
    weekDates.push(toISODate(addDays(weekStart, i)));
  }

  const taskMap = new Map<string, { am: TaskSlot[]; pm: TaskSlot[] }>();
  for (const t of tasks) {
    const key = `${t.tankId}-${t.date}`;
    const slot = taskMap.get(key) ?? { am: [], pm: [] };
    if (t.period === 'AM') slot.am.push(t);
    else slot.pm.push(t);
    taskMap.set(key, slot);
  }

  const matrix: RenderCell[][] = [];
  for (let tankIdx = 0; tankIdx < TOTAL_TANKS; tankIdx++) {
    const tankId = tankIdx + 1;
    const row: RenderCell[] = [];
    for (let dayIdx = 0; dayIdx < DAYS_PER_WEEK; dayIdx++) {
      const date = weekDates[dayIdx];
      const slot = taskMap.get(`${tankId}-${date}`);
      const dateObj = addDays(weekStart, dayIdx);
      row.push({
        tankId,
        date,
        amTask: slot?.am?.[0],
        pmTask: slot?.pm?.[0],
        amDuplicateCount: slot?.am?.length ?? 0,
        pmDuplicateCount: slot?.pm?.length ?? 0,
        isToday: isSameDay(dateObj, today),
      });
    }
    matrix.push(row);
  }

  return matrix;
}

export function getWeekDateList(weekStart: Date): string[] {
  const list: string[] = [];
  for (let i = 0; i < DAYS_PER_WEEK; i++) {
    list.push(toISODate(addDays(weekStart, i)));
  }
  return list;
}
