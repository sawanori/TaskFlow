'use client';

import { useState } from 'react';
import { Task, TaskPriority, TaskStatus } from '@/types/task';
import { useTasks } from '@/hooks/useTasks';
import { useProjects } from '@/hooks/useProjects';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

interface TaskModalProps {
  task: Task;
  onClose: () => void;
}

export function TaskModal({ task, onClose }: TaskModalProps) {
  const { updateTask, deleteTask } = useTasks();
  const { projects } = useProjects();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    projectId: task.projectId,
    dueDate: task.dueDate || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await updateTask(task.id, {
        ...formData,
        dueDate: formData.dueDate || null,
      });
      setIsEditing(false);
      onClose();
    } catch (error) {
      console.error('Failed to update task:', error);
      alert('タスクの更新に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('このタスクを削除してもよろしいですか?')) return;

    setIsSubmitting(true);
    try {
      await deleteTask(task.id);
      onClose();
    } catch (error) {
      console.error('Failed to delete task:', error);
      alert('タスクの削除に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const statusLabels: Record<TaskStatus, string> = {
    todo: '未着手',
    in_progress: '進行中',
    done: '完了',
  };

  const priorityLabels: Record<TaskPriority, string> = {
    low: '低',
    medium: '中',
    high: '高',
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={isEditing ? 'タスク編集' : 'タスク詳細'}
    >
      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="title">タイトル *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />
          </div>

          <div>
            <Label htmlFor="description">説明</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="status">ステータス</Label>
              <Select
                id="status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as TaskStatus,
                  })
                }
              >
                <option value="todo">未着手</option>
                <option value="in_progress">進行中</option>
                <option value="done">完了</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="priority">優先度</Label>
              <Select
                id="priority"
                value={formData.priority}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    priority: e.target.value as TaskPriority,
                  })
                }
              >
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="project">プロジェクト</Label>
            <Select
              id="project"
              value={formData.projectId}
              onChange={(e) =>
                setFormData({ ...formData, projectId: e.target.value })
              }
            >
              {projects?.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="dueDate">期限</Label>
            <Input
              id="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={(e) =>
                setFormData({ ...formData, dueDate: e.target.value })
              }
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? '保存中...' : '保存'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditing(false)}
              disabled={isSubmitting}
            >
              キャンセル
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-4">
            <h3 className="text-sm font-bold text-purple-600 mb-2">タイトル</h3>
            <p className="text-xl font-semibold">{task.title}</p>
          </div>

          {task.description && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">説明</h3>
              <p className="whitespace-pre-wrap">{task.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">
                ステータス
              </h3>
              <p>{statusLabels[task.status]}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">
                優先度
              </h3>
              <p>{priorityLabels[task.priority]}</p>
            </div>
          </div>

          {task.dueDate && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">期限</h3>
              <p>{formatDate(task.dueDate)}</p>
            </div>
          )}

          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-1">
              プロジェクト
            </h3>
            <p>
              {projects?.find((p) => p.id === task.projectId)?.name ||
                'プロジェクト未設定'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
            <div>
              <h3 className="font-medium mb-1">作成日</h3>
              <p>{formatDate(task.createdAt)}</p>
            </div>
            <div>
              <h3 className="font-medium mb-1">更新日</h3>
              <p>{formatDate(task.updatedAt)}</p>
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={() => setIsEditing(true)} className="flex-1">
              編集
            </Button>
            <Button
              variant="outline"
              onClick={handleDelete}
              disabled={isSubmitting}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
