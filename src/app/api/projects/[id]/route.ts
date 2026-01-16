import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getProjectById, updateProject, deleteProject } from '@/lib/repositories/project-repository';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/projects/[id]
 * プロジェクト詳細を取得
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
    const projectId = params.id;

    // プロジェクトを取得
    const project = await getProjectById(session.accessToken, spreadsheetId, projectId);

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ project });
  } catch (error) {
    console.error('Error in GET /api/projects/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to get project', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/projects/[id]
 * プロジェクトを更新
 * リクエストボディ:
 *   - name: string
 *   - description: string
 *   - color: string
 *   - progress: number
 *   - startDate: string
 *   - endDate: string | null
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
    const projectId = params.id;

    // リクエストボディを取得
    const body = await request.json();

    // 既存のプロジェクトを取得
    const existingProject = await getProjectById(session.accessToken, spreadsheetId, projectId);

    if (!existingProject) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // プロジェクトを更新
    const updatedProject = await updateProject(session.accessToken, spreadsheetId, {
      ...existingProject,
      ...body,
      id: projectId, // IDは変更不可
      createdAt: existingProject.createdAt, // 作成日時は変更不可
    });

    return NextResponse.json({ project: updatedProject });
  } catch (error) {
    console.error('Error in PUT /api/projects/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to update project', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/projects/[id]
 * プロジェクトを部分更新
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
    const projectId = params.id;

    // リクエストボディを取得
    const body = await request.json();

    // 既存のプロジェクトを取得
    const existingProject = await getProjectById(session.accessToken, spreadsheetId, projectId);

    if (!existingProject) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // プロジェクトを更新
    const updatedProject = await updateProject(session.accessToken, spreadsheetId, {
      ...existingProject,
      ...body,
      id: projectId, // IDは変更不可
      createdAt: existingProject.createdAt, // 作成日時は変更不可
    });

    return NextResponse.json({ project: updatedProject });
  } catch (error) {
    console.error('Error in PATCH /api/projects/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to update project', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/projects/[id]
 * プロジェクトを削除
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
    const projectId = params.id;

    // プロジェクトを削除
    await deleteProject(session.accessToken, spreadsheetId, projectId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/projects/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to delete project', details: String(error) },
      { status: 500 }
    );
  }
}
