'use client';

import { useState } from 'react';
import { useProjects } from '@/hooks/useProjects';
import { useTasks } from '@/hooks/useTasks';
import { ProjectList } from '@/components/project/ProjectList';
import { CreateProjectButton } from '@/components/project/CreateProjectButton';
import { CreateProjectModal } from '@/components/project/CreateProjectModal';
import { ProjectModal } from '@/components/project/ProjectModal';
import { Loading } from '@/components/ui/loading';
import { Project } from '@/types/project';

export default function ProjectsPage() {
  const { projects, isLoading, error, createProject, updateProject, deleteProject } = useProjects();
  const { tasks } = useTasks();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // プロジェクトごとのタスク数を計算
  const taskCounts = tasks?.reduce((acc, task) => {
    if (task.projectId) {
      acc[task.projectId] = (acc[task.projectId] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>) || {};

  const handleCreateProject = async (projectData: {
    name: string;
    description: string;
    color: string;
    progress: number;
    startDate: string;
    endDate: string | null;
  }) => {
    await createProject(projectData);
  };

  const handleEditProject = (project: Project) => {
    setSelectedProject(project);
  };

  const handleUpdateProject = async (projectId: string, updates: Partial<Project>) => {
    await updateProject(projectId, updates);
  };

  const handleDeleteProject = async (projectId: string) => {
    await deleteProject(projectId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-destructive mb-2">
            エラーが発生しました
          </h2>
          <p className="text-muted-foreground">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl p-6 border-2 border-primary/20">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            プロジェクト
          </h1>
          <p className="text-gray-600 mt-2 font-medium">
            プロジェクトを管理してタスクを整理しましょう
          </p>
        </div>
        <CreateProjectButton onClick={() => setIsCreateModalOpen(true)} />
      </div>

      <ProjectList
        projects={projects || []}
        taskCounts={taskCounts}
        onEdit={handleEditProject}
        onDelete={handleDeleteProject}
      />

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateProject}
      />

      <ProjectModal
        isOpen={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
        project={selectedProject}
        onUpdate={handleUpdateProject}
        onDelete={handleDeleteProject}
      />
    </div>
  );
}
