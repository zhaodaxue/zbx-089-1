import { ConflictList } from './ConflictList';

export default function ConflictSidebar() {
  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-[#7A3E1F]/25 bg-gradient-to-b from-[#FFFAEC] to-[#F7E9CA] shadow-xl">
      <ConflictList />
    </aside>
  );
}
