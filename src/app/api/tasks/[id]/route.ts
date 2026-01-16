import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getTaskById, updateTask, deleteTask } from '@/lib/repositories/task-repository';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/tasks/[id]
 * タスク詳細を取得
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // 認証チェック
    const session = await auth();
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    if (!spreadsheetId) {
      return NextResponse.json(
        { error: 'GOOGLE_SPREADSHEET_ID is not configured' },
        { status: 500 }
      );
    }

    const params = await context.params;
    const taskId = params.id;

    // タスクを取得
    const task = await getTaskById(session.accessToken, spreadsheetId, taskId);

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ task });
  } catch (error) {
    console.error('Error in GET /api/tasks/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to get task', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/tasks/[id]
 * タスクを更新
 * リクエストボディ:
 *   - title: string
 *   - description: string
 *   - status: TaskStatus
 *   - priority: TaskPriority
 *   - projectId: string
 *   - dueDate: string | null
 */
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // 認証チェック
    const session = await auth();
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    if (!spreadsheetId) {
      return NextResponse.json(
        { error: 'GOOGLE_SPREADSHEET_ID is not configured' },
        { status: 500 }
      );
    }

    const params = await context.params;
    const taskId = params.id;

    // リクエストボディを取得
    const body = await request.json();

    // 既存のタスクを取得
    const existingTask = await getTaskById(session.accessToken, spreadsheetId, taskId);

    if (!existingTask) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    // タスクを更新
    const updatedTask = await updateTask(session.accessToken, spreadsheetId, {
      ...existingTask,
      ...body,
      id: taskId, // IDは変更不可
      createdAt: existingTask.createdAt, // 作成日時は変更不可
    });

    return NextResponse.json({ task: updatedTask });
  } catch (error) {
    console.error('Error in PUT /api/tasks/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to update task', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/tasks/[id]
 * タスクを部分更新
 * リクエストボディ:
 *   - 部分的なタスクプロパティ
 */
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // 認証チェック
    const session = await auth();
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    if (!spreadsheetId) {
      return NextResponse.json(
        { error: 'GOOGLE_SPREADSHEET_ID is not configured' },
        { status: 500 }
      );
    }

    const params = await context.params;
    const taskId = params.id;

    // リクエストボディを取得
    const body = await request.json();

    // 既存のタスクを取得
    const existingTask = await getTaskById(session.accessToken, spreadsheetId, taskId);

    if (!existingTask) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    // タスクを更新
    const updatedTask = await updateTask(session.accessToken, spreadsheetId, {
      ...existingTask,
      ...body,
      id: taskId, // IDは変更不可
      createdAt: existingTask.createdAt, // 作成日時は変更不可
    });

    return NextResponse.json({ task: updatedTask });
  } catch (error) {
    console.error('Error in PATCH /api/tasks/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to update task', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/tasks/[id]
 * タスクを削除
 */
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // 認証チェック
    const session = await auth();
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    if (!spreadsheetId) {
      return NextResponse.json(
        { error: 'GOOGLE_SPREADSHEET_ID is not configured' },
        { status: 500 }
      );
    }

    const params = await context.params;
    const taskId = params.id;

    // タスクを削除
    await deleteTask(session.accessToken, spreadsheetId, taskId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/tasks/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to delete task', details: String(error) },
      { status: 500 }
    );
  }
}
