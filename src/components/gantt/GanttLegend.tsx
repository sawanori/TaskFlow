'use client';

import { Project } from '@/types/project';

interface GanttLegendProps {
  projects: Project[];
}

export function GanttLegend({ projects }: GanttLegendProps) {
  const priorityColors = [
    { label: '低優先度', color: 'bg-blue-500' },
    { label: '中優先度', color: 'bg-yellow-500' },
    { label: '高優先度', color: 'bg-red-500' },
  ];

  const statusColors = [
    { label: '未着手', color: 'border-2 border-gray-300' },
    { label: '進行中', color: 'border-2 border-blue-500' },
    { label: '完了', color: 'border-2 border-green-500' },
  ];

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl border-2 border-primary/20 shadow-xl">
      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl p-4">
        <h3 className="text-base font-bold mb-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">プロジェクト</h3>
        <div className="space-y-2">
          {projects.length === 0 ? (
            <p className="text-sm text-gray-500">プロジェクトがありません</p>
          ) : (
            projects.map(project => (
              <div key={project.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/80 transition-colors">
                <div
                  className="w-5 h-5 rounded-full shadow-md"
                  style={{
                    backgroundColor: project.color,
                    boxShadow: `0 0 10px ${project.color}40`
                  }}
                />
                <span className="text-sm font-medium">{project.name}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl p-4">
        <h3 className="text-base font-bold mb-3 bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">優先度</h3>
        <div className="space-y-2">
          {priorityColors.map(({ label, color }) => (
            <div key={label} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/80 transition-colors">
              <div className={`w-5 h-5 rounded-full shadow-md ${color}`} />
              <span className="text-sm font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl p-4">
        <h3 className="text-base font-bold mb-3 bg-gradient-to-r from-success to-secondary bg-clip-text text-transparent">ステータス</h3>
        <div className="space-y-2">
          {statusColors.map(({ label, color }) => (
            <div key={label} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/80 transition-colors">
              <div className={`w-5 h-5 rounded-lg ${color} bg-white dark:bg-gray-700 shadow-md`} />
              <span className="text-sm font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
