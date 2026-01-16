'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ColorPicker } from '@/components/ui/color-picker';
import { Progress } from '@/components/ui/progress';
import { Project } from '@/types/project';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  onUpdate: (projectId: string, updates: Partial<Project>) => Promise<void>;
  onDelete: (projectId: string) => Promise<void>;
}

export function ProjectModal({
  isOpen,
  onClose,
  project,
  onUpdate,
  onDelete,
}: ProjectModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [progress, setProgress] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description);
      setColor(project.color);
      setProgress(project.progress);
      setStartDate(project.startDate.split('T')[0]);
      setEndDate(project.endDate ? project.endDate.split('T')[0] : '');
    }
  }, [project]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!project || !name.trim()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onUpdate(project.id, {
        name,
        description,
        color,
        progress,
        startDate: new Date(startDate).toISOString(),
        endDate: endDate ? new Date(endDate).toISOString() : null,
      });

      setIsEditing(false);
      onClose();
    } catch (error) {
      console.error('Failed to update project:', error);
      alert('プロジェクトの更新に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!project) return;

    const confirmed = window.confirm(
      `プロジェクト「${project.name}」を削除してもよろしいですか？`
    );

    if (!confirmed) return;

    setIsSubmitting(true);

    try {
      await onDelete(project.id);
      onClose();
    } catch (error) {
      console.error('Failed to delete project:', error);
      alert('プロジェクトの削除に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setIsEditing(false);
      onClose();
    }
  };

  if (!project) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={isEditing ? 'プロジェクト編集' : 'プロジェクト詳細'}>
      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="edit-project-name">プロジェクト名 *</Label>
            <Input
              id="edit-project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div>
            <Label htmlFor="edit-project-description">説明</Label>
            <Textarea
              id="edit-project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <Label>カラー</Label>
            <ColorPicker value={color} onChange={setColor} />
          </div>

          <div>
            <Label htmlFor="edit-project-progress">進捗率: {progress}%</Label>
            <Input
              id="edit-project-progress"
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              disabled={isSubmitting}
            />
            <Progress value={progress} max={100} className="mt-2" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="edit-project-start-date">開始日</Label>
              <Input
                id="edit-project-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <Label htmlFor="edit-project-end-date">終了日</Label>
              <Input
                id="edit-project-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              削除
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing(false)}
                disabled={isSubmitting}
              >
                キャンセル
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? '保存中...' : '保存'}
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-3 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl p-4">
            <div
              className="w-8 h-8 rounded-full shadow-lg animate-pulse"
              style={{
                backgroundColor: project.color,
                boxShadow: `0 0 20px ${project.color}50`
              }}
            />
            <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {project.name}
            </h3>
          </div>

          <div>
            <Label>説明</Label>
            <p className="text-sm text-muted-foreground mt-1">
              {project.description || '説明なし'}
            </p>
          </div>

          <div>
            <Label>進捗率</Label>
            <div className="mt-2">
              <Progress value={project.progress} max={100} />
              <p className="text-sm text-muted-foreground mt-1">{project.progress}%</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>開始日</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {formatDate(project.startDate)}
              </p>
            </div>

            {project.endDate && (
              <div>
                <Label>終了日</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  {formatDate(project.endDate)}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>作成日時</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {formatDate(project.createdAt)}
              </p>
            </div>

            <div>
              <Label>更新日時</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {formatDate(project.updatedAt)}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={handleClose}>
              閉じる
            </Button>
            <Button onClick={() => setIsEditing(true)}>
              編集
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
