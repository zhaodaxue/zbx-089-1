import { useMemo } from 'react';
import { addDays } from '@/utils/dateUtils';
import { WEEKDAY_LABELS } from '@/utils/dateUtils';

export interface WeekDayInfo {
  index: number;
  isoDate: string;
  weekday: string;
  dateObj: Date;
}

export function useWeekDates(weekStart: Date): WeekDayInfo[] {
  return useMemo(() => {
    const list: WeekDayInfo[] = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart, i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      list.push({
        index: i,
        isoDate: `${y}-${m}-${day}`,
        weekday: WEEKDAY_LABELS[i],
        dateObj: d,
      });
    }
    return list;
  }, [weekStart]);
}
