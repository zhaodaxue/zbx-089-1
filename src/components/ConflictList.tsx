import { AlertTriangle, MapPin, CheckCircle2 } from 'lucide-react';
import { useAppStore, buildConflictIdMap } from '@/store/useAppStore';
import { CONFLICT_TYPE_LABEL } from '@/types';
import { formatDateCN } from '@/utils/dateUtils';
import type { Conflict } from '@/types';

export interface ConflictListHandle {
  onAfterLocate?: () => void;
}

interface Props {
  onAfterLocate?: () => void;
}

export function ConflictList({ onAfterLocate }: Props) {
  const { conflicts, locateConflict, focusedConflictId, tasks } = useAppStore();

  const taskCount = tasks.length;
  const conflictCount = conflicts.length;
  const idMap = buildConflictIdMap(conflicts);

  const handleLocate = (conflict: Conflict, index: number) => {
    const cid = Array.from(idMap.entries()).find(([, c]) => c === conflict)?.[0]
      ?? `${conflict.type}-${conflict.date}-${index}`;
    locateConflict(cid);
    onAfterLocate?.();
  };

  const conflictIdOf = (c: Conflict, index: number) =>
    Array.from(idMap.entries()).find(([, v]) => v === c)?.[0]
    ?? `${c.type}-${c.date}-${index}`;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b-2 border-[#7A3E1F]/20 bg-[#E8D4A8]/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-[#B03A2E]" />
          <h2
            className="text-lg font-bold text-[#5A2E17]"
            style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
          >
            实时冲突
          </h2>
        </div>
        <span
          className={`rounded-full px-3 py-0.5 text-xs font-bold shadow ${
            conflictCount > 0
              ? 'bg-[#B03A2E] text-white'
              : 'bg-[#2E5946] text-white'
          }`}
        >
          {conflictCount > 0 ? `${conflictCount} 条` : '无冲突'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {conflicts.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-4 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2E5946]/10">
              <CheckCircle2 className="h-8 w-8 text-[#2E5946]" />
            </div>
            <div>
              <p
                className="text-lg font-bold text-[#2E5946]"
                style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
              >
                全周无冲突 ✨
              </p>
              <p className="mt-1 text-xs text-[#5A2E17]/60">
                已安排 {taskCount} 条任务，可点击右上角「导出周计划」
              </p>
            </div>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {conflicts.map((c, idx) => {
              const isTank = c.type === 'TANK_DAILY_LIMIT';
              const cid = conflictIdOf(c, idx);
              const isFocused = focusedConflictId === cid;
              return (
                <li
                  key={cid}
                  className={`rounded-xl border p-3 shadow-sm transition hover:shadow-md ${
                    isFocused
                      ? 'border-[#2E5946] bg-[#E4F1EA] ring-2 ring-[#2E5946]/40 shadow-md'
                      : isTank
                        ? 'border-[#B03A2E]/40 bg-[#FDEAE6] hover:bg-[#FBDDD7]'
                        : 'border-[#C65D2B]/40 bg-[#FDF0E4] hover:bg-[#FBE5D0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                            isTank
                              ? 'bg-[#B03A2E] text-white'
                              : 'bg-[#C65D2B] text-white'
                          }`}
                        >
                          {CONFLICT_TYPE_LABEL[c.type]}
                        </span>
                        <span className="text-xs font-semibold text-[#5A2E17]/80">
                          {formatDateCN(c.date)}
                        </span>
                        {isFocused && (
                          <span className="rounded-md bg-[#2E5946] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            已定位
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm leading-snug text-[#5A2E17]">
                        {c.message}
                      </p>
                    </div>
                    <button
                      onClick={() => handleLocate(c, idx)}
                      className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold shadow-sm transition active:scale-95 ${
                        isFocused
                          ? 'bg-[#2E5946] text-white hover:brightness-110'
                          : 'bg-white/80 text-[#7A3E1F] hover:bg-[#E8D4A8]'
                      }`}
                      title={isFocused ? '取消定位' : '在矩阵中定位'}
                    >
                      <MapPin className="h-3 w-3" />
                      <span>{isFocused ? '取消' : '定位'}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-[#7A3E1F]/15 bg-white/60 px-4 py-2.5 text-center text-[11px] text-[#5A2E17]/60">
        <p>同缸同日 ≤ 1 次　·　同人同日 ≤ 2 口缸</p>
      </div>
    </div>
  );
}
