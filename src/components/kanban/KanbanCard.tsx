'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '@/types/task';
import { Card } from '@/components/ui/card';
import { Calendar, Zap } from 'lucide-react';

interface KanbanCardProps {
  task: Task;
  onClick: () => void;
}

const priorityStyles = {
  low: {
    bg: 'bg-gradient-to-r from-blue-100 to-blue-200',
    text: 'text-blue-700',
    border: 'border-blue-300',
    label: '低',
    icon: '🌊',
  },
  medium: {
    bg: 'bg-gradient-to-r from-yellow-100 to-yellow-200',
    text: 'text-yellow-700',
    border: 'border-yellow-300',
    label: '中',
    icon: '⚡',
  },
  high: {
    bg: 'bg-gradient-to-r from-red-100 to-red-200',
    text: 'text-red-700',
    border: 'border-red-300',
    label: '高',
    icon: '🔥',
  },
};

export function KanbanCard({ task, onClick }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric',
    });
  };

  const priorityStyle = priorityStyles[task.priority];

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card
        className="p-4 mb-0 cursor-pointer transition-all duration-200 hover:scale-105 hover:rotate-1 border-2"
        onClick={onClick}
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-base line-clamp-2 flex-1">{task.title}</h3>
            <span className="text-xl">{priorityStyle.icon}</span>
          </div>

          {task.description && (
            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border-2 ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border} shadow-sm`}
            >
              <Zap className="w-3 h-3" fill="currentColor" />
              {priorityStyle.label}
            </span>

            {task.dueDate && (
              <span className="text-xs font-semibold text-gray-600 flex items-center gap-1 bg-gray-100 px-2.5 py-1 rounded-full">
                <Calendar className="w-3 h-3" />
                {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
