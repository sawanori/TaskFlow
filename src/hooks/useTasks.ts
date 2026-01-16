import useSWR from 'swr';
import { Task, TaskStatus } from '@/types/task';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to fetch tasks');
  }
  const data = await res.json();
  return data.tasks;
};

export function useTasks() {
  const { data, error, isLoading, mutate } = useSWR<Task[]>('/api/tasks', fetcher);

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    if (!data) return;

    // 楽観的更新
    const optimisticData = data.map((task) =>
      task.id === taskId ? { ...task, status } : task
    );
    mutate(optimisticData, false);

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update task status');
      }

      // サーバーから最新データを再取得
      mutate();
    } catch (error) {
      // エラー時は元のデータに戻す
      mutate(data);
      throw error;
    }
  };

  const createTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        throw new Error('Failed to create task');
      }

      const result = await response.json();

      // データを再取得
      mutate();

      return result.task;
    } catch (error) {
      throw error;
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    if (!data) return;

    // 楽観的更新
    const optimisticData = data.map((task) =>
      task.id === taskId ? { ...task, ...updates } : task
    );
    mutate(optimisticData, false);

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Failed to update task');
      }

      mutate();
    } catch (error) {
      mutate(data);
      throw error;
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!data) return;

    // 楽観的更新
    const optimisticData = data.filter((task) => task.id !== taskId);
    mutate(optimisticData, false);

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete task');
      }

      mutate();
    } catch (error) {
      mutate(data);
      throw error;
    }
  };

  return {
    tasks: data,
    isLoading,
    error,
    updateTaskStatus,
    createTask,
    updateTask,
    deleteTask,
  };
}
