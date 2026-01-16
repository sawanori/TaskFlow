'use client';

import { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  change?: {
    value: number;
    isPositive: boolean;
  };
  gradient?: string;
}

export default function StatCard({ title, value, icon, change, gradient = 'from-pink-500 to-purple-600' }: StatCardProps) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-pop hover:shadow-pop-lg transition-all duration-300 hover:-translate-y-2 border-2 border-pink-100 overflow-hidden relative">
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full -mr-16 -mt-16`} />

      <div className="relative flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">{title}</p>
          <p className="text-4xl font-bold mt-2 text-gradient-pop">{value}</p>
          {change && (
            <div className={`flex items-center gap-1 mt-3 font-bold text-sm px-3 py-1.5 rounded-full w-fit ${
              change.isPositive
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {change.isPositive ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              {Math.abs(change.value)}%
            </div>
          )}
        </div>
        <div className={`flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} shadow-pop text-white transform hover:scale-110 transition-transform`}>
          <div className="text-3xl">{icon}</div>
        </div>
      </div>
    </div>
  );
}
