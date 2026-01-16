'use client';

import { useState, useMemo } from 'react';
import {
  GanttTask,
  ViewMode,
  getDateRange,
  generateTimelineColumns,
  formatDateForTimeline,
  calculateTaskPosition,
  getDaysBetween,
  isOverdue,
} from '@/lib/gantt-utils';
import { Project } from '@/types/project';
import { Card } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

interface GanttChartProps {
  tasks: GanttTask[];
  projects: Project[];
  viewMode: ViewMode;
  onTaskClick?: (taskId: string) => void;
}

export function GanttChart({
  tasks,
  projects,
  viewMode,
  onTaskClick,
}: GanttChartProps) {
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);

  // プロジェクトごとにタスクをグループ化
  const groupedTasks = useMemo(() => {
    const groups = new Map<string, GanttTask[]>();

    tasks.forEach(task => {
      const existing = groups.get(task.projectId) || [];
      groups.set(task.projectId, [...existing, task]);
    });

    return Array.from(groups.entries()).map(([projectId, projectTasks]) => {
      const project = projects.find(p => p.id === projectId);
      return {
        projectId,
        projectName: project?.name || '不明なプロジェクト',
        projectColor: project?.color || '#gray',
        tasks: projectTasks.sort((a, b) => a.startDate.getTime() - b.startDate.getTime()),
      };
    });
  }, [tasks, projects]);

  // タイムライン範囲とカラムを計算
  const { start: timelineStart, end: timelineEnd } = useMemo(
    () => getDateRange(tasks, viewMode),
    [tasks, viewMode]
  );

  const timelineColumns = useMemo(
    () => generateTimelineColumns(timelineStart, timelineEnd, viewMode),
    [timelineStart, timelineEnd, viewMode]
  );

  const hoveredTask = tasks.find(t => t.id === hoveredTaskId);

  if (tasks.length === 0) {
    return (
      <Card className="p-8 text-center bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl border-2 border-primary/20">
        <p className="text-gray-500 font-medium">
          表示できるタスクがありません。期限が設定されたタスクを作成してください。
        </p>
      </Card>
    );
  }

  const priorityBorderColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-500';
      case 'medium': return 'border-yellow-500';
      case 'low': return 'border-blue-500';
      default: return 'border-gray-300';
    }
  };

  const statusBorderStyle = (status: string) => {
    switch (status) {
      case 'done': return 'border-green-500';
      case 'in_progress': return 'border-blue-500';
      default: return 'border-gray-300';
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* ヘッダー：タイムライン */}
          <div className="flex border-b bg-gray-50 dark:bg-gray-900">
            <div className="w-64 flex-shrink-0 p-3 border-r font-semibold">
              タスク
            </div>
            <div className="flex-1 flex">
              {timelineColumns.map((date, index) => (
                <div
                  key={index}
                  className="flex-1 p-3 text-center text-sm border-r last:border-r-0"
                >
                  {formatDateForTimeline(date, viewMode)}
                </div>
              ))}
            </div>
          </div>

          {/* タスクリスト */}
          <div className="space-y-6 py-4">
            {groupedTasks.map(({ projectId, projectName, projectColor, tasks: projectTasks }) => (
              <div key={projectId} className="space-y-2">
                {/* プロジェクトヘッダー */}
                <div className="flex items-center gap-2 px-3">
                  <div
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: projectColor }}
                  />
                  <h3 className="font-semibold text-sm">{projectName}</h3>
                  <span className="text-xs text-gray-500">
                    ({projectTasks.length} タスク)
                  </span>
                </div>

                {/* タスク行 */}
                {projectTasks.map(task => {
                  const { left, width } = calculateTaskPosition(
                    task,
                    timelineStart,
                    timelineEnd
                  );
                  const overdue = isOverdue(task);

                  return (
                    <div
                      key={task.id}
                      className="flex items-center hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors"
                    >
                      {/* タスク名 */}
                      <div className="w-64 flex-shrink-0 p-3 border-r">
                        <div className="flex items-center gap-2">
                          {overdue && (
                            <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
                          )}
                          <span className="text-sm truncate" title={task.title}>
                            {task.title}
                          </span>
                        </div>
                      </div>

                      {/* タイムラインエリア */}
                      <div className="flex-1 relative h-12 px-2">
                        <div
                          className={`absolute h-8 rounded-md cursor-pointer transition-all border-2 ${priorityBorderColor(task.priority)} ${statusBorderStyle(task.status)} ${
                            hoveredTaskId === task.id ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                          }`}
                          style={{
                            left: `${left}%`,
                            width: `${width}%`,
                            backgroundColor: projectColor,
                            opacity: 0.7,
                          }}
                          onClick={() => onTaskClick?.(task.id)}
                          onMouseEnter={() => setHoveredTaskId(task.id)}
                          onMouseLeave={() => setHoveredTaskId(null)}
                        >
                          {/* 進捗バー */}
                          <div
                            className="h-full rounded-md bg-black bg-opacity-20"
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ホバー時の詳細表示 */}
      {hoveredTask && (
        <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-2 border-primary rounded-3xl shadow-2xl">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-base font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {hoveredTask.title}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 font-medium">
                プロジェクト: {hoveredTask.projectName}
              </p>
            </div>
            <div className="text-right text-sm space-y-2">
              <p className="bg-secondary/10 rounded-xl px-3 py-1">
                <span className="font-bold text-secondary">期間:</span>{' '}
                <span className="font-semibold">{getDaysBetween(hoveredTask.startDate, hoveredTask.endDate)} 日間</span>
              </p>
              <p className="bg-success/10 rounded-xl px-3 py-1">
                <span className="font-bold text-success">開始:</span>{' '}
                <span className="font-semibold">{hoveredTask.startDate.toLocaleDateString('ja-JP')}</span>
              </p>
              <p className="bg-primary/10 rounded-xl px-3 py-1">
                <span className="font-bold text-primary">終了:</span>{' '}
                <span className="font-semibold">{hoveredTask.endDate.toLocaleDateString('ja-JP')}</span>
              </p>
              <p className="bg-accent/10 rounded-xl px-3 py-1">
                <span className="font-bold text-purple-600">進捗:</span>{' '}
                <span className="font-semibold">{hoveredTask.progress}%</span>
              </p>
              {isOverdue(hoveredTask) && (
                <p className="text-red-600 font-bold bg-red-50 rounded-xl px-3 py-1">期限超過</p>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
