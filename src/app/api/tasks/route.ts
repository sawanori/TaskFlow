import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAllTasks, createTask, getTasksByStatus, getTasksByProject } from '@/lib/repositories/task-repository';
import { Task, TaskStatus } from '@/types/task';

/**
 * GET /api/tasks
 * タスク一覧を取得
 * クエリパラメータ:
 *   - status: TaskStatus（オプション）- ステータスでフィルタリング
 *   - projectId: string（オプション）- プロジェクトIDでフィルタリング
 */
export async function GET(request: NextRequest) {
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

    // クエリパラメータを取得
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as TaskStatus | null;
    const projectId = searchParams.get('projectId');

    let tasks: Task[];

    // フィルタリング条件に応じてタスクを取得
    if (status) {
      tasks = await getTasksByStatus(session.accessToken, spreadsheetId, status);
    } else if (projectId) {
      tasks = await getTasksByProject(session.accessToken, spreadsheetId, projectId);
    } else {
      tasks = await getAllTasks(session.accessToken, spreadsheetId);
    }

    return NextResponse.json({ tasks });
  } catch (error) {
    console.error('Error in GET /api/tasks:', error);
    return NextResponse.json(
      { error: 'Failed to get tasks', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * POST /api/tasks
 * タスクを作成
 * リクエストボディ:
 *   - title: string（必須）
 *   - description: string
 *   - status: TaskStatus（デフォルト: 'todo'）
 *   - priority: TaskPriority（デフォルト: 'medium'）
 *   - projectId: string（必須）
 *   - dueDate: string | null
 */
export async function POST(request: NextRequest) {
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

    // リクエストボディを取得
    const body = await request.json();

    // バリデーション
    if (!body.title || !body.projectId) {
      return NextResponse.json(
        { error: 'Title and projectId are required' },
        { status: 400 }
      );
    }

    // タスクを作成
    const taskData = {
      title: body.title,
      description: body.description || '',
      status: body.status || 'todo',
      priority: body.priority || 'medium',
      projectId: body.projectId,
      dueDate: body.dueDate || null,
    };

    const task = await createTask(session.accessToken, spreadsheetId, taskData);

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/tasks:', error);
    return NextResponse.json(
      { error: 'Failed to create task', details: String(error) },
      { status: 500 }
    );
  }
}
