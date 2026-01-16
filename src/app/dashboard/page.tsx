'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import StatsOverview from '@/components/dashboard/StatsOverview';
import TaskStatusChart from '@/components/charts/TaskStatusChart';
import TaskPriorityChart from '@/components/charts/TaskPriorityChart';
import ProjectProgressChart from '@/components/charts/ProjectProgressChart';
import WeeklyTaskChart from '@/components/charts/WeeklyTaskChart';
import RecentTasks from '@/components/dashboard/RecentTasks';
import { useState, useEffect } from 'react';

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);

  // ダミーデータ - 実際のAPIからのデータに置き換える
  const statsData = {
    totalTasks: 42,
    completedTasks: 18,
    inProgressTasks: 15,
    totalProjects: 5,
  };

  const taskStatusData = [
    { name: '未着手', value: 9 },
    { name: '進行中', value: 15 },
    { name: '完了', value: 18 },
  ];

  const taskPriorityData = [
    { name: '低', count: 12 },
    { name: '中', count: 20 },
    { name: '高', count: 10 },
  ];

  const projectProgressData = [
    { name: 'プロジェクトA', progress: 75 },
    { name: 'プロジェクトB', progress: 45 },
    { name: 'プロジェクトC', progress: 90 },
    { name: 'プロジェクトD', progress: 30 },
    { name: 'プロジェクトE', progress: 60 },
  ];

  const weeklyTaskData = [
    { date: '1/10', completed: 3 },
    { date: '1/11', completed: 5 },
    { date: '1/12', completed: 2 },
    { date: '1/13', completed: 4 },
    { date: '1/14', completed: 6 },
    { date: '1/15', completed: 3 },
    { date: '1/16', completed: 5 },
  ];

  const recentTasksData = [
    {
      id: 1,
      title: 'UI/UXデザインの見直し',
      status: '進行中',
      dueDate: '2026-01-20',
      priority: '高',
    },
    {
      id: 2,
      title: 'APIドキュメント作成',
      status: '未着手',
      dueDate: '2026-01-22',
      priority: '中',
    },
    {
      id: 3,
      title: 'テストコード実装',
      status: '進行中',
      dueDate: '2026-01-18',
      priority: '高',
    },
    {
      id: 4,
      title: 'データベース最適化',
      status: '完了',
      dueDate: '2026-01-15',
      priority: '中',
    },
    {
      id: 5,
      title: 'セキュリティレビュー',
      status: '未着手',
      dueDate: '2026-01-25',
      priority: '低',
    },
  ];

  useEffect(() => {
    // シミュレートされたローディング
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <DashboardLayout title="ダッシュボード">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">読み込み中...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="ダッシュボード">
      <div className="space-y-6">
        {/* 統計概要 */}
        <StatsOverview
          totalTasks={statsData.totalTasks}
          completedTasks={statsData.completedTasks}
          inProgressTasks={statsData.inProgressTasks}
          totalProjects={statsData.totalProjects}
        />

        {/* チャートグリッド */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="animate-fade-in" style={{ animationDelay: '100ms', animationFillMode: 'backwards' }}>
            <TaskStatusChart data={taskStatusData} />
          </div>
          <div className="animate-fade-in" style={{ animationDelay: '200ms', animationFillMode: 'backwards' }}>
            <TaskPriorityChart data={taskPriorityData} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="animate-fade-in" style={{ animationDelay: '300ms', animationFillMode: 'backwards' }}>
            <ProjectProgressChart data={projectProgressData} />
          </div>
          <div className="animate-fade-in" style={{ animationDelay: '400ms', animationFillMode: 'backwards' }}>
            <WeeklyTaskChart data={weeklyTaskData} />
          </div>
        </div>

        {/* 最近のタスク */}
        <RecentTasks tasks={recentTasksData} />
      </div>
    </DashboardLayout>
  );
}
