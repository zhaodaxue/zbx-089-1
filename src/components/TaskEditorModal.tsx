import { useEffect, useMemo, useState } from 'react';
import { X, Trash2, Check, AlertTriangle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { formatDateCN, WEEKDAY_LABELS, fromISODate } from '@/utils/dateUtils';
import { PERIOD_LABEL, PERIOD_EMOJI } from '@/types';
import type { Period } from '@/types';

const DEFAULT_OWNERS = ['陈师傅', '李大伯', '王阿公', '赵叔', '孙师'];

export default function TaskEditorModal() {
  const {
    selectedCell,
    selectCell,
    addTask,
    updateTask,
    deleteTask,
    tasks,
    lastSaveError,
    setLastSaveError,
  } = useAppStore();

  const cell = selectedCell;
  const existingTask = useMemo(() => {
    if (!cell?.existingTaskId) return undefined;
    return tasks.find((t) => t.id === cell.existingTaskId);
  }, [cell?.existingTaskId, tasks]);

  const [date, setDate] = useState('');
  const [period, setPeriod] = useState<Period>('AM');
  const [owner, setOwner] = useState('');
  const [ownerInput, setOwnerInput] = useState('');

  useEffect(() => {
    if (cell) {
      setDate(cell.date);
      setPeriod(cell.period);
      if (existingTask) {
        setOwner(existingTask.owner);
        setOwnerInput(existingTask.owner);
      } else {
        setOwner('');
        setOwnerInput('');
      }
    }
  }, [cell, existingTask]);

  if (!cell) return null;

  const weekdayIdx = (() => {
    const d = fromISODate(date || cell.date);
    const day = d.getDay();
    return day === 0 ? 6 : day - 1;
  })();

  const close = () => {
    setLastSaveError(null);
    selectCell(null);
  };

  const handleOwnerPick = (name: string) => {
    setOwner(name);
    setOwnerInput(name);
    setLastSaveError(null);
  };

  const handleOwnerInputChange = (v: string) => {
    setOwnerInput(v);
    setOwner(v);
    setLastSaveError(null);
  };

  const handleDateChange = (v: string) => {
    setDate(v);
    setLastSaveError(null);
  };

  const handlePeriodChange = (p: Period) => {
    setPeriod(p);
    setLastSaveError(null);
  };

  const canSubmit = !!date && !!period && !!owner.trim();

  const handleSubmit = () => {
    if (!canSubmit) return;
    const payload = {
      tankId: cell.tankId,
      date,
      period,
      owner: owner.trim(),
    };
    if (existingTask) {
      updateTask({ ...payload, id: existingTask.id });
    } else {
      addTask(payload);
    }
  };

  const handleDelete = () => {
    if (existingTask) {
      deleteTask(existingTask.id);
    } else {
      close();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={close}
    >
      <div className="absolute inset-0 bg-[#3D1F0F]/50 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-[#7A3E1F]/30 bg-gradient-to-br from-[#FFFAEC] via-[#FDF6E6] to-[#F4E3B7] shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#7A3E1F]/20 bg-[#E8D4A8]/60 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🫙</span>
            <h3
              className="text-lg font-bold text-[#5A2E17]"
              style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
            >
              {existingTask ? '编辑翻槽任务' : '安排翻槽任务'}
            </h3>
          </div>
          <button
            onClick={close}
            className="rounded-lg p-1.5 text-[#5A2E17]/70 transition hover:bg-white/70 hover:text-[#5A2E17]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-center gap-2 rounded-xl bg-white/70 p-2 ring-1 ring-[#7A3E1F]/15">
            <span className="text-lg">🫙</span>
            <span
              className="text-lg font-bold text-[#5A2E17]"
              style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
            >
              第 {cell.tankId} 号晒缸
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#7A3E1F]">
              计划日期
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className="flex-1 rounded-xl border-2 border-[#7A3E1F]/20 bg-white px-3 py-2.5 text-sm font-medium text-[#5A2E17] shadow-inner outline-none transition focus:border-[#7A3E1F]/50 focus:ring-4 focus:ring-[#7A3E1F]/10"
              />
              <div className="rounded-xl bg-[#7A3E1F]/10 px-3 py-2.5 text-sm font-semibold text-[#7A3E1F]">
                {date ? `${WEEKDAY_LABELS[weekdayIdx]} · ${formatDateCN(date)}` : '—'}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#7A3E1F]">
              翻槽时段
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['AM', 'PM'] as Period[]).map((p) => {
                const active = period === p;
                return (
                  <button
                    key={p}
                    onClick={() => handlePeriodChange(p)}
                    className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-bold transition active:scale-95 ${
                      active
                        ? 'border-[#C65D2B] bg-gradient-to-br from-[#E8A165] to-[#C65D2B] text-white shadow-lg'
                        : 'border-[#7A3E1F]/20 bg-white text-[#5A2E17] hover:bg-[#F7E9CA]/70'
                    }`}
                  >
                    <span className="text-xl">{PERIOD_EMOJI[p]}</span>
                    {PERIOD_LABEL[p]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#7A3E1F]">
              负责人
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {DEFAULT_OWNERS.map((name) => {
                const active = owner === name;
                return (
                  <button
                    key={name}
                    onClick={() => handleOwnerPick(name)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      active
                        ? 'bg-[#7A3E1F] text-white shadow'
                        : 'bg-white text-[#5A2E17] ring-1 ring-[#7A3E1F]/20 hover:bg-[#E8D4A8]'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={ownerInput}
              onChange={(e) => handleOwnerInputChange(e.target.value)}
              placeholder="或手动输入姓名…"
              className="w-full rounded-xl border-2 border-[#7A3E1F]/20 bg-white px-3 py-2.5 text-sm text-[#5A2E17] shadow-inner outline-none transition placeholder:text-[#7A3E1F]/35 focus:border-[#7A3E1F]/50 focus:ring-4 focus:ring-[#7A3E1F]/10"
            />
          </div>

          {lastSaveError && (
            <div className="flex items-start gap-2 rounded-xl border border-[#B03A2E]/40 bg-[#FDEAE6] p-3 shadow-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B03A2E]" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-[#B03A2E]">无法保存</div>
                <p className="mt-0.5 text-sm leading-snug text-[#5A2E17]">
                  {lastSaveError}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#7A3E1F]/15 bg-white/60 px-5 py-3">
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#B03A2E] transition hover:bg-[#B03A2E]/10 active:scale-95"
          >
            <Trash2 className="h-4 w-4" />
            <span>{existingTask ? '删除' : '取消'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={close}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#7A3E1F] transition hover:bg-[#E8D4A8] active:scale-95"
            >
              关闭
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className={`flex items-center gap-1.5 rounded-xl px-5 py-2 text-sm font-bold shadow-md transition active:scale-95 ${
                canSubmit
                  ? 'bg-gradient-to-br from-[#3A7B5C] to-[#2E5946] text-white hover:brightness-110'
                  : 'cursor-not-allowed bg-zinc-300 text-zinc-500'
              }`}
            >
              <Check className="h-4 w-4" />
              <span>{existingTask ? '保存修改' : '确认安排'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
