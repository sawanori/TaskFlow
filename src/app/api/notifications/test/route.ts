import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getNotificationConfig,
  sendTestNotification,
} from '@/lib/notifications';

/**
 * POST /api/notifications/test
 * 通知サービスのテスト送信を行う
 *
 * 認証が必要です。
 */
export async function POST(request: NextRequest) {
  try {
    // 認証チェック
    const session = await auth();
    if (!session || !session.accessToken) {
      console.warn('[NotificationTest] Unauthorized access attempt');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 通知設定の確認
    const notificationConfig = getNotificationConfig();
    if (!notificationConfig) {
      console.warn('[NotificationTest] Notification service is not configured');
      return NextResponse.json(
        {
          error: 'Notification service is not configured',
          message:
            'Please set NOTIFICATION_SERVICE and the corresponding webhook URL in your environment variables',
        },
        { status: 400 }
      );
    }

    console.log(
      `[NotificationTest] Sending test notification to ${notificationConfig.service}...`
    );

    // テスト通知を送信
    const result = await sendTestNotification(notificationConfig);

    if (!result.success) {
      console.error('[NotificationTest] Failed to send test notification:', result.error);
      return NextResponse.json(
        {
          error: 'Failed to send test notification',
          details: result.error,
          service: notificationConfig.service,
        },
        { status: 500 }
      );
    }

    console.log('[NotificationTest] Test notification sent successfully');
    return NextResponse.json({
      message: 'Test notification sent successfully',
      service: notificationConfig.service,
    });
  } catch (error) {
    console.error('[NotificationTest] Error in POST /api/notifications/test:', error);
    return NextResponse.json(
      {
        error: 'Failed to send test notification',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/notifications/test
 * 現在の通知設定を確認する
 *
 * 認証が必要です。
 */
export async function GET(request: NextRequest) {
  try {
    // 認証チェック
    const session = await auth();
    if (!session || !session.accessToken) {
      console.warn('[NotificationTest] Unauthorized access attempt');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 通知設定の確認
    const notificationConfig = getNotificationConfig();

    if (!notificationConfig) {
      return NextResponse.json({
        configured: false,
        message:
          'Notification service is not configured. Please set NOTIFICATION_SERVICE and the corresponding webhook URL.',
      });
    }

    return NextResponse.json({
      configured: true,
      service: notificationConfig.service,
      webhookConfigured: !!notificationConfig.webhookUrl,
      reminderHoursBefore: parseInt(
        process.env.REMINDER_HOURS_BEFORE || '24',
        10
      ),
    });
  } catch (error) {
    console.error('[NotificationTest] Error in GET /api/notifications/test:', error);
    return NextResponse.json(
      {
        error: 'Failed to check notification configuration',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
