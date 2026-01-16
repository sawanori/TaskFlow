'use client';

import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CreateProjectButtonProps {
  onClick: () => void;
}

export function CreateProjectButton({ onClick }: CreateProjectButtonProps) {
  return (
    <Button onClick={onClick}>
      <Plus className="w-4 h-4" />
      新規プロジェクト
    </Button>
  );
}
