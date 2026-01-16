import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { CreateTaskButton } from '@/components/kanban/CreateTaskButton';

export default function TasksPage() {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl p-6 border-2 border-primary/20">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            タスク
          </h1>
          <p className="text-gray-600 mt-2 font-medium">
            タスクをドラッグ&ドロップで管理できます
          </p>
        </div>
        <CreateTaskButton />
      </div>

      <div className="flex-1 overflow-hidden">
        <KanbanBoard />
      </div>
    </div>
  );
}
