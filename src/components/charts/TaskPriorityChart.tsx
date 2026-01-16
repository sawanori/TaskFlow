'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface TaskPriorityChartProps {
  data: {
    name: string;
    count: number;
  }[];
}

export default function TaskPriorityChart({ data }: TaskPriorityChartProps) {
  return (
    <div className="bg-gradient-to-br from-secondary/10 to-accent/10 p-6 rounded-3xl shadow-xl border-2 border-secondary/20">
      <h3 className="text-xl font-bold mb-6 bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">優先度別タスク数</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#00D4FF30" />
          <XAxis dataKey="name" stroke="#00D4FF" />
          <YAxis stroke="#00D4FF" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '2px solid #00D4FF',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(0, 212, 255, 0.3)'
            }}
          />
          <Legend />
          <Bar dataKey="count" fill="url(#colorGradient)" name="タスク数" radius={[12, 12, 0, 0]} />
          <defs>
            <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00D4FF" stopOpacity={1}/>
              <stop offset="100%" stopColor="#FFE135" stopOpacity={1}/>
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
