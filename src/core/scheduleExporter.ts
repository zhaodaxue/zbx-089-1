import type { TaskSlot, ExportRecord, ExportResult } from '@/types';
import { PERIOD_LABEL } from '@/types';
import { validateConflicts } from './conflictValidator';
import { addDays, padZero, toISODate } from '@/utils/dateUtils';

function formatCompact(d: Date): string {
  return `${d.getFullYear()}${padZero(d.getMonth() + 1)}${padZero(d.getDate())}`;
}

function downloadJSON(data: unknown, fileName: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function exportWeeklyJSON(
  tasks: TaskSlot[],
  weekStart: Date,
): ExportResult {
  const startISO = toISODate(weekStart);
  const endISO = toISODate(addDays(weekStart, 6));
  const weekTasks = tasks.filter((t) => t.date >= startISO && t.date <= endISO);

  if (weekTasks.length === 0) {
    return {
      ok: false,
      reason: '本周暂无翻槽任务，请先安排后再导出。',
    };
  }

  const conflicts = validateConflicts(weekTasks);
  if (conflicts.length > 0) {
    return {
      ok: false,
      reason: `存在 ${conflicts.length} 条冲突，请先处理。首条：${conflicts[0].message}`,
    };
  }

  const weekEnd = addDays(weekStart, 6);
  const weekStartStr = formatCompact(weekStart);
  const weekEndStr = formatCompact(weekEnd);
  const fileName = `翻槽周计划_${weekStartStr}-${weekEndStr}.json`;

  const sorted = [...weekTasks].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (a.tankId !== b.tankId) return a.tankId - b.tankId;
    return a.period.localeCompare(b.period);
  });

  const records: ExportRecord[] = sorted.map((t) => ({
    缸号: t.tankId,
    日期: t.date,
    时段: PERIOD_LABEL[t.period] as '上午' | '下午',
    负责人: t.owner,
  }));

  try {
    downloadJSON(records, fileName);
    return {
      ok: true,
      fileName,
      recordCount: records.length,
    };
  } catch (e) {
    return {
      ok: false,
      reason: e instanceof Error ? e.message : '导出失败',
    };
  }
}
