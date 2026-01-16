'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ProjectProgressChartProps {
  data: {
    name: string;
    progress: number;
  }[];
}

export default function ProjectProgressChart({ data }: ProjectProgressChartProps) {
  return (
    <div className="bg-gradient-to-br from-success/10 to-primary/10 p-6 rounded-3xl shadow-xl border-2 border-success/20">
      <h3 className="text-xl font-bold mb-6 bg-gradient-to-r from-success to-primary bg-clip-text text-transparent">プロジェクト進捗率</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#00E5A030" />
          <XAxis type="number" domain={[0, 100]} stroke="#00E5A0" />
          <YAxis dataKey="name" type="category" width={100} stroke="#00E5A0" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '2px solid #00E5A0',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(0, 229, 160, 0.3)'
            }}
          />
          <Legend />
          <Bar dataKey="progress" fill="url(#progressGradient)" name="進捗率 (%)" radius={[0, 12, 12, 0]} />
          <defs>
            <linearGradient id="progressGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00E5A0" stopOpacity={1}/>
              <stop offset="100%" stopColor="#FF6B9D" stopOpacity={1}/>
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
