'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface WeeklyTaskChartProps {
  data: {
    date: string;
    completed: number;
  }[];
}

export default function WeeklyTaskChart({ data }: WeeklyTaskChartProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">週間タスク完了推移</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="completed" stroke="#8b5cf6" name="完了タスク数" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
