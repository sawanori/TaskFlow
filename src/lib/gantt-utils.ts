import { Task } from '@/types/task';
import { Project } from '@/types/project';

export interface GanttTask {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  progress: number;
  projectId: string;
  projectName: string;
  projectColor: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'done';
}

export type ViewMode = 'day' | 'week' | 'month';

export function convertTasksToGanttTasks(
  tasks: Task[],
  projects: Project[]
): GanttTask[] {
  const projectMap = new Map(projects.map(p => [p.id, p]));

  return tasks
    .filter(task => task.dueDate) // 期限がないタスクは除外
    .map(task => {
      const project = projectMap.get(task.projectId);
      const startDate = new Date(task.createdAt);
      const endDate = new Date(task.dueDate!);

      // 進捗率を計算
      let progress = 0;
      if (task.status === 'done') {
        progress = 100;
      } else if (task.status === 'in_progress') {
        progress = 50;
      }

      return {
        id: task.id,
        title: task.title,
        startDate,
        endDate,
        progress,
        projectId: task.projectId,
        projectName: project?.name || 'Unknown',
        projectColor: project?.color || '#gray',
        priority: task.priority,
        status: task.status,
      };
    });
}

export function getDateRange(
  tasks: GanttTask[],
  viewMode: ViewMode
): { start: Date; end: Date } {
  if (tasks.length === 0) {
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return { start: today, end: nextMonth };
  }

  const dates = tasks.flatMap(task => [task.startDate, task.endDate]);
  const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
  const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));

  // ビューモードに応じて範囲を調整
  const start = new Date(minDate);
  const end = new Date(maxDate);

  if (viewMode === 'day') {
    start.setDate(start.getDate() - 3);
    end.setDate(end.getDate() + 3);
  } else if (viewMode === 'week') {
    start.setDate(start.getDate() - 7);
    end.setDate(end.getDate() + 7);
  } else if (viewMode === 'month') {
    start.setMonth(start.getMonth() - 1);
    end.setMonth(end.getMonth() + 1);
  }

  return { start, end };
}

export function generateTimelineColumns(
  startDate: Date,
  endDate: Date,
  viewMode: ViewMode
): Date[] {
  const columns: Date[] = [];
  const current = new Date(startDate);

  while (current <= endDate) {
    columns.push(new Date(current));

    if (viewMode === 'day') {
      current.setDate(current.getDate() + 1);
    } else if (viewMode === 'week') {
      current.setDate(current.getDate() + 7);
    } else if (viewMode === 'month') {
      current.setMonth(current.getMonth() + 1);
    }
  }

  return columns;
}

export function formatDateForTimeline(date: Date, viewMode: ViewMode): string {
  if (viewMode === 'day') {
    return date.toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric',
    });
  } else if (viewMode === 'week') {
    const endOfWeek = new Date(date);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    return `${date.toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric',
    })} - ${endOfWeek.toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric',
    })}`;
  } else {
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'short',
    });
  }
}

export function calculateTaskPosition(
  task: GanttTask,
  timelineStart: Date,
  timelineEnd: Date
): { left: number; width: number } {
  const totalDuration = timelineEnd.getTime() - timelineStart.getTime();
  const taskStart = Math.max(task.startDate.getTime(), timelineStart.getTime());
  const taskEnd = Math.min(task.endDate.getTime(), timelineEnd.getTime());

  const left = ((taskStart - timelineStart.getTime()) / totalDuration) * 100;
  const width = ((taskEnd - taskStart) / totalDuration) * 100;

  return { left, width: Math.max(width, 0.5) }; // 最小幅を確保
}

export function getDaysBetween(start: Date, end: Date): number {
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function isOverdue(task: GanttTask): boolean {
  return task.status !== 'done' && task.endDate < new Date();
}
