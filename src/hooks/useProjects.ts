'use client';

import { useCallback } from 'react';
import useSWR, { mutate } from 'swr';
import { Project } from '@/types/project';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to fetch projects');
  }
  const data = await res.json();
  return data.projects;
};

export function useProjects() {
  const { data, error, isLoading } = useSWR<Project[]>('/api/projects', fetcher);

  const projects: Project[] = data || [];

  const createProject = useCallback(
    async (projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
      // 楽観的更新用の仮プロジェクト
      const optimisticProject: Project = {
        ...projectData,
        id: `temp-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // 楽観的更新
      await mutate(
        '/api/projects',
        [...projects, optimisticProject],
        false
      );

      try {
        const response = await fetch('/api/projects', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(projectData),
        });

        if (!response.ok) {
          throw new Error('Failed to create project');
        }

        const { project } = await response.json();

        // サーバーから返されたプロジェクトで更新
        await mutate('/api/projects');

        return project;
      } catch (error) {
        // エラー時は楽観的更新を元に戻す
        await mutate('/api/projects');
        throw error;
      }
    },
    [projects]
  );

  const updateProject = useCallback(
    async (projectId: string, updates: Partial<Project>) => {
      // 楽観的更新
      const optimisticProjects = projects.map((p) =>
        p.id === projectId
          ? { ...p, ...updates, updatedAt: new Date().toISOString() }
          : p
      );

      await mutate('/api/projects', optimisticProjects, false);

      try {
        const response = await fetch(`/api/projects/${projectId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updates),
        });

        if (!response.ok) {
          throw new Error('Failed to update project');
        }

        const { project } = await response.json();

        // サーバーから返されたプロジェクトで更新
        await mutate('/api/projects');

        return project;
      } catch (error) {
        // エラー時は楽観的更新を元に戻す
        await mutate('/api/projects');
        throw error;
      }
    },
    [projects]
  );

  const deleteProject = useCallback(
    async (projectId: string) => {
      // 楽観的更新
      const optimisticProjects = projects.filter((p) => p.id !== projectId);

      await mutate('/api/projects', optimisticProjects, false);

      try {
        const response = await fetch(`/api/projects/${projectId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete project');
        }

        // サーバーから最新のデータを取得
        await mutate('/api/projects');
      } catch (error) {
        // エラー時は楽観的更新を元に戻す
        await mutate('/api/projects');
        throw error;
      }
    },
    [projects]
  );

  return {
    projects,
    isLoading,
    error,
    createProject,
    updateProject,
    deleteProject,
  };
}
