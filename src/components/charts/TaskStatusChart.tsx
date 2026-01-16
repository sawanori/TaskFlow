'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface TaskStatusChartProps {
  data: {
    name: string;
    value: number;
  }[];
}

const COLORS = {
  '未着手': '#FF6B9D',
  '進行中': '#00D4FF',
  '完了': '#00E5A0',
};

export default function TaskStatusChart({ data }: TaskStatusChartProps) {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-3xl shadow-xl border-2 border-primary/20">
      <h3 className="text-xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">タスクステータス</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
