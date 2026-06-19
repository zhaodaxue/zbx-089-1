import { X, AlertTriangle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { ConflictList } from './ConflictList';

export default function ConflictPanel() {
  const { conflictPanelOpen, setConflictPanelOpen, conflicts } = useAppStore();

  if (!conflictPanelOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col md:hidden animate-in fade-in duration-200"
      onClick={() => setConflictPanelOpen(false)}
    >
      <div className="absolute inset-0 bg-[#3D1F0F]/50 backdrop-blur-sm" />

      <div
        className="relative mx-auto mt-auto flex h-[70vh] w-full max-w-[520px] flex-col overflow-hidden rounded-t-3xl border-t-2 border-l-2 border-r-2 border-[#7A3E1F]/30 bg-gradient-to-b from-[#FFFAEC] to-[#F7E9CA] shadow-2xl animate-in slide-in-from-bottom duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#7A3E1F]/20 bg-[#E8D4A8]/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#B03A2E]" />
            <h3
              className="text-base font-bold text-[#5A2E17]"
              style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}
            >
              冲突列表（{conflicts.length}）
            </h3>
          </div>
          <button
            onClick={() => setConflictPanelOpen(false)}
            className="rounded-lg p-1.5 text-[#5A2E17]/70 transition hover:bg-white/70 hover:text-[#5A2E17]"
            title="关闭"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <ConflictList onAfterLocate={() => setConflictPanelOpen(false)} />
        </div>
      </div>
    </div>
  );
}
