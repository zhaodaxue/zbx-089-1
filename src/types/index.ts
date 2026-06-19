export type Period = 'AM' | 'PM';

export const PERIOD_LABEL: Record<Period, string> = {
  AM: '上午',
  PM: '下午',
};

export const PERIOD_EMOJI: Record<Period, string> = {
  AM: '🌅',
  PM: '🌇',
};

export interface TaskSlot {
  id: string;
  tankId: number;
  date: string;
  period: Period;
  owner: string;
}

export interface RenderCell {
  tankId: number;
  date: string;
  amTask?: TaskSlot;
  pmTask?: TaskSlot;
  amDuplicateCount: number;
  pmDuplicateCount: number;
  isToday: boolean;
}

export type ConflictType = 'TANK_DAILY_LIMIT' | 'OWNER_DAILY_LIMIT' | 'SLOT_DUPLICATE';

export interface Conflict {
  type: ConflictType;
  message: string;
  affectedTaskIds: string[];
  tankIds: number[];
  date: string;
}

export const CONFLICT_TYPE_LABEL: Record<ConflictType, string> = {
  TANK_DAILY_LIMIT: '缸冲突',
  OWNER_DAILY_LIMIT: '人冲突',
  SLOT_DUPLICATE: '时段重复',
};

export interface ExportRecord {
  缸号: number;
  日期: string;
  时段: '上午' | '下午';
  负责人: string;
}

export interface ExportResult {
  ok: boolean;
  reason?: string;
  fileName?: string;
  recordCount?: number;
}

export const TOTAL_TANKS = 6;
export const DAYS_PER_WEEK = 7;
