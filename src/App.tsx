import { useEffect } from 'react';
import TopBar from '@/components/TopBar';
import WeekMatrix from '@/components/WeekMatrix';
import ConflictSidebar from '@/components/ConflictSidebar';
import ConflictPanel from '@/components/ConflictPanel';
import TaskEditorModal from '@/components/TaskEditorModal';
import { useAppStore } from '@/store/useAppStore';

export default function App() {
  const hydrate = useAppStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5E6C4]">
      <div
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 10% 20%, rgba(198, 93, 43, 0.08) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(46, 89, 70, 0.08) 0%, transparent 40%), url("data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22 stitchTiles=%22stitch%22/><feColorMatrix values=%220 0 0 0 0.48  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 0.05 0%22/></filter><rect width=%22200%22 height=%22200%22 filter=%22url(%23n)%22/></svg>")',
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <TopBar />

        <main className="mx-auto flex w-full max-w-[1600px] flex-1 gap-4 p-4 md:p-6">
          <div className="min-w-0 flex-[3]">
            <WeekMatrix />
          </div>
          <div className="hidden w-[340px] shrink-0 md:block">
            <ConflictSidebar />
          </div>
        </main>

        <footer className="border-t border-[#7A3E1F]/15 bg-[#FDF6E6]/70 py-3 text-center text-xs text-[#7A3E1F]/60">
          古法酱油晒场 · 翻槽周计划白板 · 数据保存在本地浏览器
        </footer>
      </div>

      <ConflictPanel />
      <TaskEditorModal />
    </div>
  );
}
