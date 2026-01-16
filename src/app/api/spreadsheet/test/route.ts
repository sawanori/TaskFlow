import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { google } from 'googleapis';

/**
 * スプレッドシート接続テストAPI
 */
export async function POST(req: NextRequest) {
  try {
    // 認証確認
    const session = await auth();
    if (!session?.accessToken) {
      return NextResponse.json(
        { error: '認証されていません' },
        { status: 401 }
      );
    }

    // リクエストボディからスプレッドシートIDを取得
    const { spreadsheetId } = await req.json();

    if (!spreadsheetId) {
      return NextResponse.json(
        { error: 'スプレッドシートIDが指定されていません' },
        { status: 400 }
      );
    }

    // Google Sheets APIクライアントの初期化
    const auth2Client = new google.auth.OAuth2();
    auth2Client.setCredentials({
      access_token: session.accessToken,
    });

    const sheets = google.sheets({ version: 'v4', auth: auth2Client });

    try {
      // スプレッドシートの情報を取得して接続をテスト
      const response = await sheets.spreadsheets.get({
        spreadsheetId,
        fields: 'properties.title,sheets.properties.title',
      });

      const title = response.data.properties?.title;
      const sheetNames = response.data.sheets?.map(
        (sheet) => sheet.properties?.title
      );

      return NextResponse.json({
        success: true,
        title,
        sheetNames,
        message: '接続に成功しました',
      });
    } catch (error: any) {
      // Google API特有のエラーハンドリング
      if (error.code === 404) {
        return NextResponse.json(
          {
            error:
              'スプレッドシートが見つかりません。IDを確認してください。',
          },
          { status: 404 }
        );
      }

      if (error.code === 403) {
        return NextResponse.json(
          {
            error:
              'スプレッドシートへのアクセス権限がありません。共有設定を確認してください。',
          },
          { status: 403 }
        );
      }

      throw error;
    }
  } catch (error) {
    console.error('Spreadsheet test error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'スプレッドシートの接続テストに失敗しました',
      },
      { status: 500 }
    );
  }
}
