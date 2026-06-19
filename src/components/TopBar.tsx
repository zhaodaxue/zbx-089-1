import { ChevronLeft, ChevronRight, Calendar, Download, AlertTriangle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { fromISODate, addWeeks, addDays } from '@/utils/dateUtils';
import { exportWeeklyJSON } from '@/core/scheduleExporter';

export default function TopBar() {
  const {
    currentWeekStart,
    setWeek,
    conflicts,
    tasks,
    conflictPanelOpen,
    setConflictPanelOpen,
  } = useAppStore();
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

  const toggleConflictPanel = () => setConflictPanelOpen(!conflictPanelOpen);

  return (
    <header className="border-b-2 border-[#7A3E1F]/30 bg-gradient-to-r from-[#FDF6E6] via-[#F7E9CA] to-[#FDF6E6] shadow-sm">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-4">
        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7A3E1F] text-xl shadow-md ring-2 ring-[#7A3E1F]/30 ring-offset-2 ring-offset-[#FDF6E6] md:h-12 md:w-12 md:text-2xl">
            🫙
          </div>
          <div>
            <h1
              className="text-lg text-[#3D1F0F] md:text-2xl"
              style={{ fontFamily: '"ZCOOL XiaoWei", "Ma Shan Zheng", "STKaiti", serif', letterSpacing: '0.1em' }}
            >
              古法酱油 · 翻槽周计划
            </h1>
            <p className="hidden mt-0.5 text-xs text-[#7A3E1F]/70 md:block">
              晒场白板 · 实时校验 · 一键导出
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-[#7A3E1F]/25 bg-white/70 p-1 shadow-sm">
            <button
              onClick={handlePrevWeek}
              className="rounded-lg p-1.5 text-[#7A3E1F] transition hover:bg-[#E8D4A8] active:scale-95 md:p-2"
              title="上一周"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleThisWeek}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#7A3E1F] transition hover:bg-[#E8D4A8] active:scale-95 md:px-3 md:py-1.5 md:text-sm"
              title="回到本周"
            >
              <Calendar className="h-3 w-3 md:h-3.5 md:w-3.5" />
              <span className="hidden sm:inline">{rangeLabel}</span>
              <span className="sm:hidden">本周</span>
            </button>
            <button
              onClick={handleNextWeek}
              className="rounded-lg p-1.5 text-[#7A3E1F] transition hover:bg-[#E8D4A8] active:scale-95 md:p-2"
              title="下一周"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={toggleConflictPanel}
            className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold shadow-md transition active:scale-95 md:hidden ${
              hasConflicts
                ? 'bg-gradient-to-br from-[#B03A2E] to-[#7A2718] text-white'
                : weekTasksCount > 0
                  ? 'bg-gradient-to-br from-[#3A7B5C] to-[#2E5946] text-white'
                  : 'bg-zinc-300 text-zinc-500'
            }`}
            title={
              hasConflicts
                ? `${conflicts.length} 条冲突，点击查看`
                : weekTasksCount > 0
                  ? '本周无冲突'
                  : '本周暂无任务'
            }
          >
            <AlertTriangle className="h-4 w-4" />
            {hasConflicts ? (
              <span className="text-xs font-bold">{conflicts.length} 冲突</span>
            ) : weekTasksCount > 0 ? (
              <span className="text-xs font-bold">无冲突</span>
            ) : (
              <span className="text-xs font-bold">空</span>
            )}
          </button>

          <button
            onClick={handleExport}
            disabled={exportDisabled}
            title={weekTasksCount === 0 ? '本周暂无任务，无法导出' : hasConflicts ? '存在冲突，无法导出' : '导出本周翻槽计划'}
            className={`relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold shadow-md transition active:scale-95 md:px-4 md:py-2.5 ${
              exportDisabled
                ? 'cursor-not-allowed bg-zinc-300 text-zinc-500'
                : 'bg-gradient-to-br from-[#3A7B5C] to-[#2E5946] text-white shadow-[#2E5946]/30 hover:brightness-110'
            }`}
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">导出周计划</span>
            <span className="sm:hidden">导出</span>
            <span className="hidden md:flex absolute -right-2 -top-2 h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white shadow">
              {conflicts.length > 0 ? (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#B03A2E] px-1">
                  {conflicts.length}
                </span>
              ) : weekTasksCount > 0 ? (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#2E5946] px-1 text-xs">
                  OK
                </span>
              ) : (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-zinc-400 px-1">
                  空
                </span>
              )}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
