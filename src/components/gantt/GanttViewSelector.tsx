'use client';

import { ViewMode } from '@/lib/gantt-utils';
import { Button } from '@/components/ui/button';
import { Calendar, CalendarDays, CalendarRange } from 'lucide-react';

interface GanttViewSelectorProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export function GanttViewSelector({
  viewMode,
  onViewModeChange,
}: GanttViewSelectorProps) {
  return (
    <div className="flex gap-3 bg-gradient-to-r from-primary/10 to-secondary/10 p-2 rounded-3xl">
      <Button
        variant={viewMode === 'day' ? 'default' : 'outline'}
        onClick={() => onViewModeChange('day')}
        size="sm"
        className={`flex items-center gap-2 rounded-2xl transition-all duration-300 ${
          viewMode === 'day'
            ? 'bg-gradient-to-r from-primary to-secondary shadow-lg scale-110'
            : 'hover:scale-105'
        }`}
      >
        <Calendar className="h-5 w-5" />
        日
      </Button>
      <Button
        variant={viewMode === 'week' ? 'default' : 'outline'}
        onClick={() => onViewModeChange('week')}
        size="sm"
        className={`flex items-center gap-2 rounded-2xl transition-all duration-300 ${
          viewMode === 'week'
            ? 'bg-gradient-to-r from-primary to-secondary shadow-lg scale-110'
            : 'hover:scale-105'
        }`}
      >
        <CalendarDays className="h-5 w-5" />
        週
      </Button>
      <Button
        variant={viewMode === 'month' ? 'default' : 'outline'}
        onClick={() => onViewModeChange('month')}
        size="sm"
        className={`flex items-center gap-2 rounded-2xl transition-all duration-300 ${
          viewMode === 'month'
            ? 'bg-gradient-to-r from-primary to-secondary shadow-lg scale-110'
            : 'hover:scale-105'
        }`}
      >
        <CalendarRange className="h-5 w-5" />
        月
      </Button>
    </div>
  );
}
