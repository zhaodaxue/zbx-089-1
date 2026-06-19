import { ChevronLeft, ChevronRight, Calendar, Download } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { fromISODate, addWeeks, addDays } from '@/utils/dateUtils';
import { exportWeeklyJSON } from '@/core/scheduleExporter';

export default function TopBar() {
  const { currentWeekStart, setWeek, conflicts, tasks } = useAppStore();
  const weekStart = fromISODate(currentWeekStart);
  const weekEnd = addDays(weekStart, 6);
  const rangeLabel = `${weekStart.getFullYear()}.${weekStart.getMonth() + 1}.${weekStart.getDate()} – ${weekEnd.getMonth() + 1}.${weekEnd.getDate()}`;
  const hasConflicts = conflicts.length > 0;

  const startISO = currentWeekStart;
  const endISO = (() => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 6);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  })();
  const weekTasksCount = tasks.filter((t) => t.date >= startISO && t.date <= endISO).length;
  const exportDisabled = hasConflicts || weekTasksCount === 0;

  const handlePrevWeek = () => setWeek(addWeeks(weekStart, -1));
  const handleNextWeek = () => setWeek(addWeeks(weekStart, 1));
  const handleThisWeek = () => setWeek(new Date());

  const handleExport = () => {
    const result = exportWeeklyJSON(tasks, weekStart);
    if (!result.ok) {
      alert(`导出门禁未通过：${result.reason}`);
    }
  };

  return (
    <header className="border-b-2 border-[#7A3E1F]/30 bg-gradient-to-r from-[#FDF6E6] via-[#F7E9CA] to-[#FDF6E6] shadow-sm">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#7A3E1F] text-2xl shadow-md ring-2 ring-[#7A3E1F]/30 ring-offset-2 ring-offset-[#FDF6E6]">
            🫙
          </div>
          <div>
            <h1
              className="text-2xl text-[#3D1F0F]"
              style={{ fontFamily: '"ZCOOL XiaoWei", "Ma Shan Zheng", "STKaiti", serif', letterSpacing: '0.1em' }}
            >
              古法酱油 · 翻槽周计划
            </h1>
            <p className="mt-0.5 text-xs text-[#7A3E1F]/70">
              晒场白板 · 实时校验 · 一键导出
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-[#7A3E1F]/25 bg-white/70 p-1 shadow-sm">
            <button
              onClick={handlePrevWeek}
              className="rounded-lg p-2 text-[#7A3E1F] transition hover:bg-[#E8D4A8] active:scale-95"
              title="上一周"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleThisWeek}
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-[#7A3E1F] transition hover:bg-[#E8D4A8] active:scale-95"
              title="回到本周"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>{rangeLabel}</span>
            </button>
            <button
              onClick={handleNextWeek}
              className="rounded-lg p-2 text-[#7A3E1F] transition hover:bg-[#E8D4A8] active:scale-95"
              title="下一周"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={handleExport}
            disabled={exportDisabled}
            title={weekTasksCount === 0 ? '本周暂无任务，无法导出' : hasConflicts ? '存在冲突，无法导出' : '导出本周翻槽计划'}
            className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-md transition active:scale-95 ${
              exportDisabled
                ? 'cursor-not-allowed bg-zinc-300 text-zinc-500'
                : 'bg-gradient-to-br from-[#3A7B5C] to-[#2E5946] text-white shadow-[#2E5946]/30 hover:brightness-110'
            }`}
          >
            <Download className="h-4 w-4" />
            <span>导出周计划</span>
            {conflicts.length > 0 ? (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#B03A2E] px-1 text-xs font-bold text-white shadow">
                {conflicts.length}
              </span>
            ) : weekTasksCount > 0 ? (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#2E5946] px-1 text-xs font-bold text-white shadow">
                OK
              </span>
            ) : (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-zinc-400 px-1 text-[10px] font-bold text-white shadow">
                空
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
