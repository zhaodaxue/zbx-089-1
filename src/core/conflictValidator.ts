import type { TaskSlot, Conflict, ConflictType } from '@/types';

export function validateConflicts(tasks: TaskSlot[]): Conflict[] {
  const conflicts: Conflict[] = [];

  const tankDayMap = new Map<string, TaskSlot[]>();
  const ownerDayMap = new Map<string, TaskSlot[]>();
  const slotMap = new Map<string, TaskSlot[]>();

  for (const t of tasks) {
    const tdKey = `${t.tankId}-${t.date}`;
    if (!tankDayMap.has(tdKey)) tankDayMap.set(tdKey, []);
    tankDayMap.get(tdKey)!.push(t);

    const odKey = `${t.owner}-${t.date}`;
    if (!ownerDayMap.has(odKey)) ownerDayMap.set(odKey, []);
    ownerDayMap.get(odKey)!.push(t);

    const slotKey = `${t.tankId}-${t.date}-${t.period}`;
    if (!slotMap.has(slotKey)) slotMap.set(slotKey, []);
    slotMap.get(slotKey)!.push(t);
  }

  for (const [, list] of slotMap) {
    if (list.length > 1) {
      const sample = list[0];
      const periodLabel = sample.period === 'AM' ? '上午' : '下午';
      const ids = list.map((x) => x.id);
      const tankIds = Array.from(new Set(list.map((x) => x.tankId)));
      conflicts.push({
        type: 'SLOT_DUPLICATE' as ConflictType,
        message: `第 ${sample.tankId} 号缸 ${sample.date} ${periodLabel} 时段存在 ${list.length} 条重复任务`,
        affectedTaskIds: ids,
        tankIds,
        date: sample.date,
      });
    }
  }

  for (const [, list] of tankDayMap) {
    if (list.length > 1) {
      const sample = list[0];
      const ids = list.map((x) => x.id);
      const tankIds = Array.from(new Set(list.map((x) => x.tankId)));
      conflicts.push({
        type: 'TANK_DAILY_LIMIT' as ConflictType,
        message: `第 ${sample.tankId} 号缸在 ${sample.date} 安排了 ${list.length} 次翻槽（上限1次）`,
        affectedTaskIds: ids,
        tankIds,
        date: sample.date,
      });
    }
  }

  for (const [, list] of ownerDayMap) {
    if (list.length > 2) {
      const sample = list[0];
      const ids = list.map((x) => x.id);
      const tankIds = Array.from(new Set(list.map((x) => x.tankId)));
      conflicts.push({
        type: 'OWNER_DAILY_LIMIT' as ConflictType,
        message: `负责人「${sample.owner}」在 ${sample.date} 安排了 ${list.length} 口缸（上限2口）`,
        affectedTaskIds: ids,
        tankIds,
        date: sample.date,
      });
    }
  }

  conflicts.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.type.localeCompare(b.type);
  });

  return conflicts;
}
