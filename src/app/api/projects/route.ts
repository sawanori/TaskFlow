import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAllProjects, createProject } from '@/lib/repositories/project-repository';
import { Project } from '@/types/project';

/**
 * GET /api/projects
 * プロジェクト一覧を取得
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

    // プロジェクトを取得
    const projects: Project[] = await getAllProjects(session.accessToken, spreadsheetId);

    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Error in GET /api/projects:', error);
    return NextResponse.json(
      { error: 'Failed to get projects', details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * POST /api/projects
 * プロジェクトを作成
 * リクエストボディ:
 *   - name: string（必須）
 *   - description: string
 *   - color: string（デフォルト: '#3B82F6'）
 *   - progress: number（デフォルト: 0）
 *   - startDate: string（デフォルト: 現在時刻）
 *   - endDate: string | null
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
    if (!body.name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    // プロジェクトを作成
    const projectData = {
      name: body.name,
      description: body.description || '',
      color: body.color || '#3B82F6',
      progress: body.progress || 0,
      startDate: body.startDate || new Date().toISOString(),
      endDate: body.endDate || null,
    };

    const project = await createProject(session.accessToken, spreadsheetId, projectData);

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/projects:', error);
    return NextResponse.json(
      { error: 'Failed to create project', details: String(error) },
      { status: 500 }
    );
  }
}
