'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ColorPicker } from '@/components/ui/color-picker';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (projectData: {
    name: string;
    description: string;
    color: string;
    progress: number;
    startDate: string;
    endDate: string | null;
  }) => Promise<void>;
}

export function CreateProjectModal({ isOpen, onClose, onCreate }: CreateProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('プロジェクト名を入力してください');
      return;
    }

    setIsSubmitting(true);

    try {
      await onCreate({
        name,
        description,
        color,
        progress: 0,
        startDate: new Date(startDate).toISOString(),
        endDate: endDate ? new Date(endDate).toISOString() : null,
      });

      // フォームをリセット
      setName('');
      setDescription('');
      setColor('#3B82F6');
      setStartDate(new Date().toISOString().split('T')[0]);
      setEndDate('');

      onClose();
    } catch (error) {
      console.error('Failed to create project:', error);
      alert('プロジェクトの作成に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setName('');
      setDescription('');
      setColor('#3B82F6');
      setStartDate(new Date().toISOString().split('T')[0]);
      setEndDate('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="新規プロジェクト作成">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl p-4">
          <Label htmlFor="project-name" className="text-purple-700 font-semibold">プロジェクト名 *</Label>
          <Input
            id="project-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="プロジェクト名を入力"
            required
            disabled={isSubmitting}
            className="mt-2 rounded-xl border-2 border-primary/20 focus:border-primary transition-colors"
          />
        </div>

        <div className="bg-gradient-to-br from-secondary/5 to-accent/5 rounded-2xl p-4">
          <Label htmlFor="project-description" className="text-secondary font-semibold">説明</Label>
          <Textarea
            id="project-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="プロジェクトの説明を入力"
            rows={3}
            disabled={isSubmitting}
            className="mt-2 rounded-xl border-2 border-secondary/20 focus:border-secondary transition-colors"
          />
        </div>

        <div className="bg-gradient-to-br from-accent/10 to-success/10 rounded-2xl p-4">
          <Label className="text-purple-700 font-semibold">カラー</Label>
          <div className="mt-2">
            <ColorPicker value={color} onChange={setColor} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-success/10 rounded-2xl p-4">
            <Label htmlFor="project-start-date" className="text-success font-semibold">開始日</Label>
            <Input
              id="project-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={isSubmitting}
              className="mt-2 rounded-xl border-2 border-success/20 focus:border-success transition-colors"
            />
          </div>

          <div className="bg-primary/10 rounded-2xl p-4">
            <Label htmlFor="project-end-date" className="text-primary font-semibold">終了日</Label>
            <Input
              id="project-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={isSubmitting}
              className="mt-2 rounded-xl border-2 border-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="rounded-2xl px-6 hover:scale-105 transition-transform"
          >
            キャンセル
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="rounded-2xl px-6 bg-gradient-to-r from-primary to-secondary hover:scale-105 transition-transform shadow-lg"
          >
            {isSubmitting ? '作成中...' : '作成'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
