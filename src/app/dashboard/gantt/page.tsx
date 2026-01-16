'use client';

import { useState, useMemo } from 'react';
import useSWR from 'swr';
import { Task } from '@/types/task';
import { Project } from '@/types/project';
import { GanttChart } from '@/components/gantt/GanttChart';
import { GanttViewSelector } from '@/components/gantt/GanttViewSelector';
import { GanttLegend } from '@/components/gantt/GanttLegend';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loading } from '@/components/ui/loading';
import { EmptyState } from '@/components/ui/empty-state';
import { convertTasksToGanttTasks, ViewMode } from '@/lib/gantt-utils';
import { BarChart3 } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function GanttPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');

  const { data: tasks, error: tasksError } = useSWR<Task[]>(
    '/api/tasks',
    fetcher
  );
  const { data: projects, error: projectsError } = useSWR<Project[]>(
    '/api/projects',
    fetcher
  );

  const isLoading = !tasks || !projects;
  const hasError = tasksError || projectsError;

  // フィルター処理
  const filteredTasks = useMemo(() => {
    if (!tasks || !projects) return [];

    let filtered = tasks;

    // プロジェクトでフィルター
    if (selectedProjectId !== 'all') {
      filtered = filtered.filter(task => task.projectId === selectedProjectId);
    }

    // 期間でフィルター
    if (selectedPeriod !== 'all') {
      const now = new Date();
      const filterDate = new Date();

      switch (selectedPeriod) {
        case 'week':
          filterDate.setDate(now.getDate() + 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() + 1);
          break;
        case 'quarter':
          filterDate.setMonth(now.getMonth() + 3);
          break;
      }

      filtered = filtered.filter(task => {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        return dueDate >= now && dueDate <= filterDate;
      });
    }

    return filtered;
  }, [tasks, projects, selectedProjectId, selectedPeriod]);

  // ガントチャート用データに変換
  const ganttTasks = useMemo(() => {
    if (!filteredTasks || !projects) return [];
    return convertTasksToGanttTasks(filteredTasks, projects);
  }, [filteredTasks, projects]);

  if (isLoading) {
    return <Loading />;
  }

  if (hasError) {
    return (
      <div className="p-6">
        <EmptyState
          icon={BarChart3}
          title="エラーが発生しました"
          description="データの読み込みに失敗しました。"
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center justify-between bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl p-6 border-2 border-primary/20">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            ガントチャート
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2 font-medium">
            タスクのタイムラインを可視化
          </p>
        </div>
        <GanttViewSelector
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      </div>

      {/* フィルターエリア */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* プロジェクト選択 */}
          <div>
            <Label htmlFor="project-filter">プロジェクト</Label>
            <Select
              id="project-filter"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="mt-1"
            >
              <option value="all">すべてのプロジェクト</option>
              {projects?.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </Select>
          </div>

          {/* 期間選択 */}
          <div>
            <Label htmlFor="period-filter">表示期間</Label>
            <Select
              id="period-filter"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="mt-1"
            >
              <option value="all">すべて</option>
              <option value="week">今後1週間</option>
              <option value="month">今後1ヶ月</option>
              <option value="quarter">今後3ヶ月</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* コンテンツエリア */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* ガントチャート */}
        <div className="lg:col-span-3">
          <Card className="p-6">
            <GanttChart
              tasks={ganttTasks}
              projects={projects || []}
              viewMode={viewMode}
            />
          </Card>
        </div>

        {/* 凡例 */}
        <div className="lg:col-span-1">
          <GanttLegend projects={projects || []} />
        </div>
      </div>

      {/* タスク統計 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl border-2 border-primary/20 hover:scale-105 transition-transform">
          <div className="text-center">
            <p className="text-sm font-bold text-purple-600">総タスク数</p>
            <p className="text-4xl font-bold mt-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {ganttTasks.length}
            </p>
          </div>
        </Card>
        <Card className="p-6 bg-gradient-to-br from-secondary/10 to-accent/10 rounded-3xl border-2 border-secondary/20 hover:scale-105 transition-transform">
          <div className="text-center">
            <p className="text-sm font-bold text-secondary">進行中</p>
            <p className="text-4xl font-bold mt-3 text-secondary">
              {ganttTasks.filter(t => t.status === 'in_progress').length}
            </p>
          </div>
        </Card>
        <Card className="p-6 bg-gradient-to-br from-success/10 to-primary/10 rounded-3xl border-2 border-success/20 hover:scale-105 transition-transform">
          <div className="text-center">
            <p className="text-sm font-bold text-success">完了</p>
            <p className="text-4xl font-bold mt-3 text-success">
              {ganttTasks.filter(t => t.status === 'done').length}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
