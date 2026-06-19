import { X } from 'lucide-react';
import type { TaskSlot } from '@/types';
import { PERIOD_EMOJI } from '@/types';
import { useAppStore } from '@/store/useAppStore';

interface Props {
  task: TaskSlot;
  position: 'AM' | 'PM';
  duplicateCount: number;
  isHighlighted: boolean;
  isConflict: boolean;
  onClick: () => void;
}

export default function TaskBlock({
  task,
  position,
  duplicateCount,
  isHighlighted,
  isConflict,
  onClick,
}: Props) {
  const hasDuplicate = duplicateCount > 1;
  const { deleteTask } = useAppStore();

  const baseClass =
    'absolute left-1 right-1 flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-xs font-medium shadow-sm transition-all cursor-pointer select-none group';

  const positionClass =
    position === 'AM' ? 'top-1 h-[calc(50%-6px)]' : 'bottom-1 h-[calc(50%-6px)]';

  const colorClass = isConflict
    ? 'bg-gradient-to-br from-[#E86B5D] to-[#B03A2E] text-white ring-2 ring-[#B03A2E]/70'
    : hasDuplicate
      ? 'bg-gradient-to-br from-[#D97706] to-[#92400E] text-white ring-2 ring-[#D97706]/70 animate-pulse'
      : 'bg-gradient-to-br from-[#E8A165] to-[#C65D2B] text-white hover:brightness-105';

  const highlightClass = isHighlighted
    ? 'ring-4 ring-[#2E5946] ring-offset-1 scale-[1.03] z-10'
    : '';

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteTask(task.id);
  };

  return (
    <div
      className={`${baseClass} ${positionClass} ${colorClass} ${highlightClass}`}
      onClick={onClick}
      title={`${task.owner} · ${PERIOD_EMOJI[task.period]}${task.period === 'AM' ? '上午' : '下午'}`}
    >
      <span className="text-base leading-none">{PERIOD_EMOJI[task.period]}</span>
      <span className="truncate flex-1 drop-shadow-sm">{task.owner}</span>
      {hasDuplicate && (
        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-black/40 px-1 text-[10px] font-bold text-white shadow">
          ×{duplicateCount}
        </span>
      )}
      <button
        onClick={handleDelete}
        className="opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/20 rounded p-0.5"
        title="删除任务"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
