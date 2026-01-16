import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAllTasks } from '@/lib/repositories/task-repository';
import {
  getNotificationConfig,
  sendNotification,
} from '@/lib/notifications';
import { Task } from '@/types/task';

/**
 * 期限が近いタスクをフィルタリングする
 * @param tasks - 全タスク
 * @param hoursBefore - 何時間前までのタスクを含めるか
 * @returns 期限が近いタスクの配列
 */
function filterUpcomingTasks(tasks: Task[], hoursBefore: number): Task[] {
  const now = new Date();
  const threshold = new Date(now.getTime() + hoursBefore * 60 * 60 * 1000);

  return tasks.filter((task) => {
    // 期限が設定されていないタスクは除外
    if (!task.dueDate) {
      return false;
    }

    // 完了済みタスクは除外
    if (task.status === 'done') {
      return false;
    }

    try {
      const dueDate = new Date(task.dueDate);

      // 期限が過ぎている、または期限がthreshold以内のタスク
      return dueDate <= threshold;
    } catch {
      // 日付のパースに失敗した場合は除外
      return false;
    }
  });
}

/**
 * GET /api/reminders/check
 * 期限が近いタスクをチェックし、通知を送信する
 * Vercel Cron Jobsから呼び出されることを想定
 *
 * クエリパラメータ:
 *   - cron_secret: string（Vercel Cron用の認証トークン）
 */
export async function GET(request: NextRequest) {
  try {
    // Cron Job用の認証チェック（本番環境）
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      console.warn('[Reminder] Invalid cron secret');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // スプレッドシートIDの確認
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    if (!spreadsheetId) {
      console.error('[Reminder] GOOGLE_SPREADSHEET_ID is not configured');
      return NextResponse.json(
        { error: 'GOOGLE_SPREADSHEET_ID is not configured' },
        { status: 500 }
      );
    }

    // 通知設定の確認
    const notificationConfig = getNotificationConfig();
    if (!notificationConfig) {
      console.warn(
        '[Reminder] Notification service is not configured, skipping'
      );
      return NextResponse.json(
        {
          message: 'Notification service is not configured',
          tasksChecked: 0,
          upcomingTasks: 0,
        },
        { status: 200 }
      );
    }

    // システムユーザーのアクセストークンを取得
    // Note: Cron Jobからの呼び出しのため、サービスアカウントを使用することを推奨
    const session = await auth();
    let accessToken: string;

    if (session?.accessToken) {
      accessToken = session.accessToken;
    } else {
      // セッションがない場合は、サービスアカウントを使用
      // この実装では簡略化のため、環境変数から直接取得することを想定
      const serviceAccountToken = process.env.SERVICE_ACCOUNT_TOKEN;
      if (!serviceAccountToken) {
        console.error(
          '[Reminder] No session and SERVICE_ACCOUNT_TOKEN is not configured'
        );
        return NextResponse.json(
          {
            error:
              'Authentication failed: no session and SERVICE_ACCOUNT_TOKEN is not configured',
          },
          { status: 500 }
        );
      }
      accessToken = serviceAccountToken;
    }

    // リマインダーの時間設定を取得（デフォルト: 24時間前）
    const reminderHoursBefore = parseInt(
      process.env.REMINDER_HOURS_BEFORE || '24',
      10
    );

    // 全タスクを取得
    console.log('[Reminder] Fetching all tasks...');
    const allTasks = await getAllTasks(accessToken, spreadsheetId);
    console.log(`[Reminder] Fetched ${allTasks.length} tasks`);

    // 期限が近いタスクをフィルタリング
    const upcomingTasks = filterUpcomingTasks(allTasks, reminderHoursBefore);
    console.log(`[Reminder] Found ${upcomingTasks.length} upcoming tasks`);

    // 通知を送信
    if (upcomingTasks.length > 0) {
      console.log('[Reminder] Sending notification...');
      const result = await sendNotification(notificationConfig, upcomingTasks);

      if (!result.success) {
        console.error('[Reminder] Failed to send notification:', result.error);
        return NextResponse.json(
          {
            error: 'Failed to send notification',
            details: result.error,
            tasksChecked: allTasks.length,
            upcomingTasks: upcomingTasks.length,
          },
          { status: 500 }
        );
      }

      console.log('[Reminder] Notification sent successfully');
    } else {
      console.log('[Reminder] No upcoming tasks, skipping notification');
    }

    return NextResponse.json({
      message: 'Reminder check completed successfully',
      tasksChecked: allTasks.length,
      upcomingTasks: upcomingTasks.length,
      notificationSent: upcomingTasks.length > 0,
    });
  } catch (error) {
    console.error('[Reminder] Error in GET /api/reminders/check:', error);
    return NextResponse.json(
      {
        error: 'Failed to check reminders',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
