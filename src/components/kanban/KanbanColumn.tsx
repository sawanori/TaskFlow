'use client';

import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Task, TaskStatus } from '@/types/task';
import { KanbanCard } from './KanbanCard';
import { Circle, Loader, CheckCircle2 } from 'lucide-react';

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

const columnStyles = {
  todo: {
    bg: 'bg-gradient-to-br from-pink-50 to-pink-100',
    border: 'border-pink-300',
    icon: Circle,
    iconColor: 'text-pink-500',
    badge: 'bg-pink-500',
  },
  in_progress: {
    bg: 'bg-gradient-to-br from-cyan-50 to-cyan-100',
    border: 'border-cyan-300',
    icon: Loader,
    iconColor: 'text-cyan-500',
    badge: 'bg-cyan-500',
  },
  done: {
    bg: 'bg-gradient-to-br from-green-50 to-green-100',
    border: 'border-green-300',
    icon: CheckCircle2,
    iconColor: 'text-green-500',
    badge: 'bg-green-500',
  },
};

export function KanbanColumn({
  status,
  title,
  tasks,
  onTaskClick,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  const style = columnStyles[status];
  const Icon = style.icon;

  return (
    <div className="flex-1 min-w-[300px]">
      <div
        className={`border-3 rounded-3xl p-5 h-full transition-all duration-300 ${style.bg} ${style.border} ${
          isOver ? 'border-purple-500 border-4 scale-105 shadow-pop-lg' : 'shadow-pop'
        }`}
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className={`h-6 w-6 ${style.iconColor} ${status === 'in_progress' ? 'animate-spin' : ''}`} />
            <h2 className="font-bold text-xl">{title}</h2>
          </div>
          <span className={`${style.badge} text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-pop`}>
            {tasks.length}
          </span>
        </div>

        <div ref={setNodeRef} className="space-y-3 min-h-[200px]">
          <SortableContext
            items={tasks.map((task) => task.id)}
            strategy={verticalListSortingStrategy}
          >
            {tasks.map((task) => (
              <KanbanCard
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </SortableContext>
        </div>
      </div>
    </div>
  );
}
