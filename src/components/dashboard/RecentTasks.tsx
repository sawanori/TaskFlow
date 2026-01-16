'use client';

interface Task {
  id: number;
  title: string;
  status: string;
  dueDate: string;
  priority: string;
}

interface RecentTasksProps {
  tasks: Task[];
}

const statusColors = {
  '未着手': 'bg-gray-100 text-gray-800',
  '進行中': 'bg-blue-100 text-blue-800',
  '完了': 'bg-green-100 text-green-800',
};

const priorityColors = {
  '低': 'text-gray-500',
  '中': 'text-yellow-600',
  '高': 'text-red-600',
};

export default function RecentTasks({ tasks }: RecentTasksProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">最近のタスク</h3>
      <div className="space-y-4">
        {tasks.length === 0 ? (
          <p className="text-gray-500 text-center py-8">タスクがありません</p>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className="border-b pb-4 last:border-b-0">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{task.title}</h4>
                  <div className="flex items-center gap-3 mt-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        statusColors[task.status as keyof typeof statusColors]
                      }`}
                    >
                      {task.status}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        priorityColors[task.priority as keyof typeof priorityColors]
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(task.dueDate).toLocaleDateString('ja-JP')}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
