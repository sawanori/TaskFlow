import { Task } from '@/types/task';
import * as slack from './slack';
import * as discord from './discord';

export type NotificationService = 'slack' | 'discord';

export interface NotificationConfig {
  service: NotificationService;
  webhookUrl: string;
}

/**
 * 設定に応じて適切な通知サービスにメッセージを送信する
 */
export async function sendNotification(
  config: NotificationConfig,
  tasks: Task[]
): Promise<{ success: boolean; error?: string }> {
  try {
    if (tasks.length === 0) {
      console.log('[Notification] No tasks to notify');
      return { success: true };
    }

    switch (config.service) {
      case 'slack': {
        const message = slack.createTaskReminderMessage(tasks);
        return await slack.sendSlackMessage(config.webhookUrl, message);
      }
      case 'discord': {
        const message = discord.createTaskReminderMessage(tasks);
        return await discord.sendDiscordMessage(config.webhookUrl, message);
      }
      default:
        return {
          success: false,
          error: `Unknown notification service: ${config.service}`,
        };
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    console.error('[Notification] Error:', errorMessage);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * テストメッセージを送信する
 */
export async function sendTestNotification(
  config: NotificationConfig
): Promise<{ success: boolean; error?: string }> {
  try {
    switch (config.service) {
      case 'slack': {
        const message = slack.createTestMessage();
        return await slack.sendSlackMessage(config.webhookUrl, message);
      }
      case 'discord': {
        const message = discord.createTestMessage();
        return await discord.sendDiscordMessage(config.webhookUrl, message);
      }
      default:
        return {
          success: false,
          error: `Unknown notification service: ${config.service}`,
        };
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    console.error('[Notification] Error:', errorMessage);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * 環境変数から通知設定を取得する
 */
export function getNotificationConfig(): NotificationConfig | null {
  const service = process.env.NOTIFICATION_SERVICE as NotificationService;
  const webhookUrl =
    service === 'slack'
      ? process.env.SLACK_WEBHOOK_URL
      : service === 'discord'
        ? process.env.DISCORD_WEBHOOK_URL
        : undefined;

  if (!service || !webhookUrl) {
    console.warn(
      '[Notification] Notification service or webhook URL not configured'
    );
    return null;
  }

  return {
    service,
    webhookUrl,
  };
}
