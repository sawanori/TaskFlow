'use client';

import StatCard from './StatCard';

interface StatsOverviewProps {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  totalProjects: number;
}

export default function StatsOverview({
  totalTasks,
  completedTasks,
  inProgressTasks,
  totalProjects,
}: StatsOverviewProps) {
  const completionRate = totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(1) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        title="総タスク数"
        value={totalTasks}
        icon={<span>📋</span>}
        change={{ value: 12, isPositive: true }}
      />
      <StatCard
        title="完了タスク数"
        value={completedTasks}
        icon={<span>✅</span>}
        change={{ value: 8, isPositive: true }}
      />
      <StatCard
        title="進行中タスク数"
        value={inProgressTasks}
        icon={<span>⚡</span>}
        change={{ value: 5, isPositive: false }}
      />
      <StatCard
        title="プロジェクト数"
        value={totalProjects}
        icon={<span>📁</span>}
      />
    </div>
  );
}
