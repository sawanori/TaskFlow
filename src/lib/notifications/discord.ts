import { Task } from '@/types/task';

interface DiscordEmbed {
  title?: string;
  description?: string;
  color?: number;
  fields?: Array<{
    name: string;
    value: string;
    inline?: boolean;
  }>;
  timestamp?: string;
  footer?: {
    text: string;
  };
}

interface DiscordMessage {
  embeds: DiscordEmbed[];
}

/**
 * Discordにメッセージを送信する
 */
export async function sendDiscordMessage(
  webhookUrl: string,
  message: DiscordMessage
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Discord] Failed to send message:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      return {
        success: false,
        error: `HTTP ${response.status}: ${errorText}`,
      };
    }

    console.log('[Discord] Message sent successfully');
    return { success: true };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    console.error('[Discord] Error sending message:', errorMessage);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * 優先度に応じた色を取得する
 */
function getPriorityColor(priority: string): number {
  switch (priority) {
    case 'high':
      return 0xef4444; // red-500
    case 'medium':
      return 0xf59e0b; // amber-500
    case 'low':
      return 0x10b981; // green-500
    default:
      return 0x6b7280; // gray-500
  }
}

/**
 * タスクリマインダー用のDiscordメッセージを生成する
 */
export function createTaskReminderMessage(tasks: Task[]): DiscordMessage {
  const embeds: DiscordEmbed[] = [
    {
      title: '📋 タスクリマインダー',
      description: `期限が近いタスクが **${tasks.length}件** あります。`,
      color: 0x5865f2, // Discord brand color
      timestamp: new Date().toISOString(),
    },
  ];

  // 各タスクの情報を追加
  tasks.forEach((task) => {
    const priorityEmoji =
      task.priority === 'high'
        ? '🔴'
        : task.priority === 'medium'
          ? '🟡'
          : '🟢';

    const statusText =
      task.status === 'todo'
        ? '未着手'
        : task.status === 'in_progress'
          ? '進行中'
          : '完了';

    const fields = [
      {
        name: '優先度',
        value: `${priorityEmoji} ${task.priority}`,
        inline: true,
      },
      {
        name: 'ステータス',
        value: statusText,
        inline: true,
      },
      {
        name: '期限',
        value: task.dueDate || '未設定',
        inline: true,
      },
    ];

    if (task.description) {
      fields.push({
        name: '説明',
        value: task.description,
        inline: false,
      });
    }

    embeds.push({
      title: task.title,
      color: getPriorityColor(task.priority),
      fields,
    });
  });

  return { embeds };
}

/**
 * テスト用のDiscordメッセージを生成する
 */
export function createTestMessage(): DiscordMessage {
  return {
    embeds: [
      {
        title: '✅ Discord通知テスト',
        description: 'Discord Webhookの接続が正常に動作しています。',
        color: 0x10b981, // green-500
        timestamp: new Date().toISOString(),
        footer: {
          text: 'タスク管理システム',
        },
      },
    ],
  };
}
