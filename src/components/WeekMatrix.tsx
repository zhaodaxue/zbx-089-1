import { useEffect, useMemo, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { buildRenderMatrix } from '@/core/scheduleRenderer';
import { fromISODate, formatDateCN, getTodayISO, isTodayISO } from '@/utils/dateUtils';
import { useWeekDates } from '@/hooks/useWeekDates';
import TaskBlock from './TaskBlock';
import { TOTAL_TANKS } from '@/types';

export default function WeekMatrix() {
  const {
    currentWeekStart,
    tasks,
    selectCell,
    highlightedTaskIds,
    conflicts,
  } = useAppStore();

  const scrollRef = useRef<HTMLDivElement>(null);

  const weekStart = useMemo(() => fromISODate(currentWeekStart), [currentWeekStart]);
  const todayISO = useMemo(() => getTodayISO(), [currentWeekStart]);
  const weekDates = useWeekDates(weekStart);
  const matrix = useMemo(
    () => buildRenderMatrix(weekStart, tasks, todayISO),
    [weekStart, tasks, todayISO],
  );

  const conflictTaskIdSet = useMemo(() => {
    const s = new Set<string>();
    for (const c of conflicts) {
      for (const id of c.affectedTaskIds) s.add(id);
    }
    return s;
  }, [conflicts]);

  const highlightedSet = useMemo(
    () => new Set(highlightedTaskIds),
    [highlightedTaskIds],
  );

  const handleSlotClick = (tankId: number, date: string, period: 'AM' | 'PM') => {
    const existing = tasks.find(
      (t) => t.tankId === tankId && t.date === date && t.period === period,
    );
    selectCell({
      tankId,
      date,
      period,
      existingTaskId: existing?.id,
    });
  };

  useEffect(() => {
    if (highlightedTaskIds.length === 0 || !scrollRef.current) return;
    const firstId = highlightedTaskIds[0];
    const firstTask = tasks.find((t) => t.id === firstId);
    if (!firstTask) return;
    const sel: HTMLElement | null = scrollRef.current.querySelector(
      `[data-cell="${firstTask.tankId}-${firstTask.date}"]`,
    );
    if (sel && 'scrollIntoView' in sel) {
      sel.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    }
  }, [highlightedTaskIds, tasks]);

  return (
    <div
      ref={scrollRef}
      className="flex flex-col overflow-auto rounded-2xl border-2 border-[#7A3E1F]/25 bg-white shadow-xl"
    >
      <div className="grid grid-cols-[80px_repeat(7,minmax(0,1fr))] border-b-2 border-[#7A3E1F]/25 bg-gradient-to-b from-[#F7E9CA] to-[#E8D4A8]/70">
        <div className="flex h-16 items-center justify-center border-r border-[#7A3E1F]/20 text-xs font-semibold text-[#7A3E1F]/80">
          缸号\日期
        </div>
        {weekDates.map((wd) => {
          const isToday = isTodayISO(wd.isoDate, todayISO);
          const isWeekend = wd.index >= 5;
          return (
            <div
              key={wd.isoDate}
              className={`flex h-16 flex-col items-center justify-center border-r border-[#7A3E1F]/20 last:border-r-0 ${
                isToday ? 'bg-[#FFF3D6]/90 shadow-inner' : ''
              } ${isWeekend ? 'text-[#C65D2B]' : 'text-[#7A3E1F]'}`}
            >
              <span className="text-xs font-semibold">{wd.weekday}</span>
              <span
                className={`mt-0.5 rounded-md px-2 py-0.5 text-lg font-bold ${
                  isToday
                    ? 'bg-[#7A3E1F] text-white shadow-md'
                    : 'bg-white/70 ring-1 ring-[#7A3E1F]/15'
                }`}
              >
                {formatDateCN(wd.isoDate)}
              </span>
              {isToday && (
                <span className="mt-0.5 text-[10px] font-semibold text-[#B03A2E]">
                  今天
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div
        className="grid flex-1"
        style={{ gridTemplateColumns: `80px repeat(7, minmax(0, 1fr))` }}
      >
        {Array.from({ length: TOTAL_TANKS }).map((_, tankIdx) => {
          const tankId = tankIdx + 1;
          const row = matrix[tankIdx];
          return (
            <RowFragment
              key={tankId}
              tankId={tankId}
              row={row}
              conflictTaskIdSet={conflictTaskIdSet}
              highlightedSet={highlightedSet}
              onSlotClick={handleSlotClick}
            />
          );
        })}
      </div>
    </div>
  );
}

interface RowProps {
  tankId: number;
  row: ReturnType<typeof buildRenderMatrix>[number];
  conflictTaskIdSet: Set<string>;
  highlightedSet: Set<string>;
  onSlotClick: (tankId: number, date: string, period: 'AM' | 'PM') => void;
}

function RowFragment({
  tankId,
  row,
  conflictTaskIdSet,
  highlightedSet,
  onSlotClick,
}: RowProps) {
  return (
    <>
      <div
        className={`flex flex-col items-center justify-center border-r-2 border-[#7A3E1F]/20 bg-gradient-to-b from-[#FBF3DE] to-[#F0DDB0] ${
          tankId < 6 ? 'border-b border-[#7A3E1F]/15' : ''
        }`}
      >
        <span className="text-2xl">🫙</span>
        <span
          className="mt-1 text-lg font-bold text-[#5A2E17]"
          style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
        >
          {tankId} 号缸
        </span>
      </div>
      {row.map((cell, dayIdx) => (
        <div
          key={`${tankId}-${cell.date}`}
          data-cell={`${tankId}-${cell.date}`}
          className={`relative min-h-[96px] border-r border-[#7A3E1F]/10 last:border-r-0 ${
            cell.isToday
              ? 'bg-[#FFF9E8]/70'
              : dayIdx >= 5
                ? 'bg-[#FBF3DE]/40'
                : 'bg-white'
          } ${tankId < 6 ? 'border-b border-dashed border-[#7A3E1F]/15' : ''} transition-colors hover:bg-[#F7E9CA]/40`}
        >
          {!cell.amTask && !cell.pmTask && (
            <div className="absolute inset-0 flex items-center justify-center text-[#7A3E1F]/20 text-xs pointer-events-none select-none">
              点击安排
            </div>
          )}
          <button
            onClick={() => onSlotClick(tankId, cell.date, 'AM')}
            className="absolute left-0 right-0 top-0 h-1/2 w-full cursor-pointer rounded-b-none"
            aria-label={`${tankId}缸 ${cell.date} 上午`}
          />
          <button
            onClick={() => onSlotClick(tankId, cell.date, 'PM')}
            className="absolute bottom-0 left-0 right-0 h-1/2 w-full cursor-pointer rounded-t-none"
            aria-label={`${tankId}缸 ${cell.date} 下午`}
          />
          {cell.amTask && (
            <TaskBlock
              task={cell.amTask}
              position="AM"
              duplicateCount={cell.amDuplicateCount}
              isHighlighted={highlightedSet.has(cell.amTask.id)}
              isConflict={conflictTaskIdSet.has(cell.amTask.id)}
              onClick={() => onSlotClick(tankId, cell.date, 'AM')}
            />
          )}
          {cell.pmTask && (
            <TaskBlock
              task={cell.pmTask}
              position="PM"
              duplicateCount={cell.pmDuplicateCount}
              isHighlighted={highlightedSet.has(cell.pmTask.id)}
              isConflict={conflictTaskIdSet.has(cell.pmTask.id)}
              onClick={() => onSlotClick(tankId, cell.date, 'PM')}
            />
          )}
        </div>
      ))}
    </>
  );
}
