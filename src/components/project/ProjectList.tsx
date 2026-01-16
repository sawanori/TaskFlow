'use client';

import { Project } from '@/types/project';
import { ProjectCard } from './ProjectCard';
import { EmptyState } from '@/components/ui/empty-state';

interface ProjectListProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
  taskCounts?: Record<string, number>;
}

export function ProjectList({ projects, onEdit, onDelete, taskCounts = {} }: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <EmptyState
        title="プロジェクトがありません"
        description="新しいプロジェクトを作成してタスクを管理しましょう"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map((project, index) => (
        <div
          key={project.id}
          className="animate-fade-in"
          style={{
            animationDelay: `${index * 100}ms`,
            animationFillMode: 'backwards'
          }}
        >
          <ProjectCard
            project={project}
            taskCount={taskCounts[project.id] || 0}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}
