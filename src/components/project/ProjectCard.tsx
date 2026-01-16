'use client';

import { Edit2, Trash2 } from 'lucide-react';
import { Project } from '@/types/project';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface ProjectCardProps {
  project: Project;
  taskCount?: number;
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
}

export function ProjectCard({ project, taskCount = 0, onEdit, onDelete }: ProjectCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  return (
    <Card className="hover:scale-105 hover:shadow-2xl transition-all duration-300 rounded-3xl border-2 overflow-hidden group"
      style={{
        borderColor: project.color,
        background: `linear-gradient(135deg, ${project.color}10 0%, transparent 100%)`
      }}>
      <CardHeader className="relative">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-6 h-6 rounded-full shadow-lg animate-pulse"
                style={{
                  backgroundColor: project.color,
                  boxShadow: `0 0 20px ${project.color}50`
                }}
              />
              <CardTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {project.name}
              </CardTitle>
            </div>
            <CardDescription className="text-base">{project.description || '説明なし'}</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(project)}
              aria-label="プロジェクトを編集"
              className="hover:bg-primary/10 hover:scale-110 transition-transform rounded-2xl"
            >
              <Edit2 className="w-5 h-5 text-primary" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(project.id)}
              aria-label="プロジェクトを削除"
              className="hover:bg-destructive/10 hover:scale-110 transition-transform rounded-2xl"
            >
              <Trash2 className="w-5 h-5 text-destructive" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-white/50 rounded-2xl p-4 backdrop-blur-sm">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-semibold text-purple-600">進捗</span>
              <span className="font-bold text-lg" style={{ color: project.color }}>
                {project.progress}%
              </span>
            </div>
            <Progress value={project.progress} max={100} className="h-3 rounded-full" />
          </div>
          <div className="flex justify-between text-sm bg-gradient-to-r from-secondary/20 to-accent/20 rounded-2xl p-3">
            <span className="font-semibold text-secondary">タスク数</span>
            <span className="font-bold text-lg text-secondary">{taskCount}件</span>
          </div>
          {project.startDate && (
            <div className="flex justify-between text-sm bg-success/10 rounded-2xl p-3">
              <span className="font-semibold text-success">開始日</span>
              <span className="font-medium text-success">{formatDate(project.startDate)}</span>
            </div>
          )}
          {project.endDate && (
            <div className="flex justify-between text-sm bg-primary/10 rounded-2xl p-3">
              <span className="font-semibold text-primary">終了日</span>
              <span className="font-medium text-primary">{formatDate(project.endDate)}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
