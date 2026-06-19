import type { TaskSlot, Conflict, ConflictType } from '@/types';

export function validateConflicts(tasks: TaskSlot[]): Conflict[] {
  const conflicts: Conflict[] = [];

  const tankDayMap = new Map<string, TaskSlot[]>();
  const ownerDayMap = new Map<string, TaskSlot[]>();

  for (const t of tasks) {
    const tdKey = `${t.tankId}-${t.date}`;
    if (!tankDayMap.has(tdKey)) tankDayMap.set(tdKey, []);
    tankDayMap.get(tdKey)!.push(t);

    const odKey = `${t.owner}-${t.date}`;
    if (!ownerDayMap.has(odKey)) ownerDayMap.set(odKey, []);
    ownerDayMap.get(odKey)!.push(t);
  }

  for (const [key, list] of tankDayMap) {
    if (list.length > 1) {
      const sep = key.indexOf('-');
      const tankIdStr = key.slice(0, sep);
      const date = key.slice(sep + 1);
      const tankId = Number(tankIdStr);
      const ids = list.map((x) => x.id);
      const tankIds = Array.from(new Set(list.map((x) => x.tankId)));
      conflicts.push({
        type: 'TANK_DAILY_LIMIT' as ConflictType,
        message: `第 ${tankId} 号缸在 ${date} 安排了 ${list.length} 次翻槽（上限1次）`,
        affectedTaskIds: ids,
        tankIds,
        date,
      });
    }
  }

  for (const [key, list] of ownerDayMap) {
    if (list.length > 2) {
      const sep = key.indexOf('-');
      const owner = key.slice(0, sep);
      const date = key.slice(sep + 1);
      const ids = list.map((x) => x.id);
      const tankIds = Array.from(new Set(list.map((x) => x.tankId)));
      conflicts.push({
        type: 'OWNER_DAILY_LIMIT' as ConflictType,
        message: `负责人「${owner}」在 ${date} 安排了 ${list.length} 口缸（上限2口）`,
        affectedTaskIds: ids,
        tankIds,
        date,
      });
    }
  }

  conflicts.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.type.localeCompare(b.type);
  });

  return conflicts;
}
