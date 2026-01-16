import { Task } from '@/types/task';

interface SlackBlock {
  type: string;
  text?: {
    type: string;
    text: string;
  };
  fields?: Array<{
    type: string;
    text: string;
  }>;
  accessory?: unknown;
}

interface SlackMessage {
  blocks: SlackBlock[];
}

/**
 * Slackにメッセージを送信する
 */
export async function sendSlackMessage(
  webhookUrl: string,
  message: SlackMessage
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
      console.error('[Slack] Failed to send message:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      return {
        success: false,
        error: `HTTP ${response.status}: ${errorText}`,
      };
    }

    console.log('[Slack] Message sent successfully');
    return { success: true };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    console.error('[Slack] Error sending message:', errorMessage);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * タスクリマインダー用のSlackメッセージを生成する
 */
export function createTaskReminderMessage(tasks: Task[]): SlackMessage {
  const blocks: SlackBlock[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: '📋 タスクリマインダー',
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `期限が近いタスクが *${tasks.length}件* あります。`,
      },
    },
    {
      type: 'divider',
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

    blocks.push({
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*タスク名*\n${task.title}`,
        },
        {
          type: 'mrkdwn',
          text: `*優先度*\n${priorityEmoji} ${task.priority}`,
        },
        {
          type: 'mrkdwn',
          text: `*ステータス*\n${statusText}`,
        },
        {
          type: 'mrkdwn',
          text: `*期限*\n${task.dueDate || '未設定'}`,
        },
      ],
    });

    if (task.description) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `_${task.description}_`,
        },
      });
    }

    blocks.push({
      type: 'divider',
    });
  });

  return { blocks };
}

/**
 * テスト用のSlackメッセージを生成する
 */
export function createTestMessage(): SlackMessage {
  return {
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '✅ Slack通知テスト',
        },
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: 'Slack Webhookの接続が正常に動作しています。',
        },
      },
    ],
  };
}
