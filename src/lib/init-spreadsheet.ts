import { sheets_v4 } from 'googleapis';
import { getSheetClient, batchUpdate } from './google-sheets';

/**
 * スプレッドシートを初期化する（Tasks と Projects シートを作成）
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 */
export async function initializeSpreadsheet(
  accessToken: string,
  spreadsheetId: string
): Promise<void> {
  try {
    const client = getSheetClient(accessToken);

    // 既存のシート情報を取得
    const spreadsheet = await client.spreadsheets.get({
      spreadsheetId,
    });

    const existingSheets = spreadsheet.data.sheets?.map(
      (sheet) => sheet.properties?.title
    ) || [];

    const requests: sheets_v4.Schema$Request[] = [];

    // Tasks シートが存在しない場合は作成
    if (!existingSheets.includes('Tasks')) {
      requests.push({
        addSheet: {
          properties: {
            title: 'Tasks',
            gridProperties: {
              rowCount: 1000,
              columnCount: 9,
            },
          },
        },
      });
    }

    // Projects シートが存在しない場合は作成
    if (!existingSheets.includes('Projects')) {
      requests.push({
        addSheet: {
          properties: {
            title: 'Projects',
            gridProperties: {
              rowCount: 1000,
              columnCount: 9,
            },
          },
        },
      });
    }

    // シートを作成
    if (requests.length > 0) {
      await batchUpdate(client, spreadsheetId, requests);
      console.log('Sheets created successfully');
    }

    // ヘッダー行を追加
    await initializeHeaders(client, spreadsheetId, existingSheets);

    console.log('Spreadsheet initialized successfully');
  } catch (error) {
    console.error('Error initializing spreadsheet:', error);
    throw new Error(`Failed to initialize spreadsheet: ${error}`);
  }
}

/**
 * シートのヘッダー行を初期化
 * @param client - Google Sheets クライアント
 * @param spreadsheetId - スプレッドシートID
 * @param existingSheets - 既存のシート名のリスト
 */
async function initializeHeaders(
  client: sheets_v4.Sheets,
  spreadsheetId: string,
  existingSheets: (string | null | undefined)[]
): Promise<void> {
  const updates: sheets_v4.Schema$ValueRange[] = [];

  // Tasks シートのヘッダー
  if (!existingSheets.includes('Tasks')) {
    updates.push({
      range: 'Tasks!A1:I1',
      values: [[
        'ID',
        'Title',
        'Description',
        'Status',
        'Priority',
        'Project ID',
        'Due Date',
        'Created At',
        'Updated At',
      ]],
    });
  }

  // Projects シートのヘッダー
  if (!existingSheets.includes('Projects')) {
    updates.push({
      range: 'Projects!A1:I1',
      values: [[
        'ID',
        'Name',
        'Description',
        'Color',
        'Progress',
        'Start Date',
        'End Date',
        'Created At',
        'Updated At',
      ]],
    });
  }

  // バッチでヘッダーを更新
  if (updates.length > 0) {
    await client.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: 'USER_ENTERED',
        data: updates,
      },
    });

    console.log('Headers initialized successfully');
  }
}

/**
 * スプレッドシートのフォーマットを整える（オプション）
 * ヘッダー行を太字にし、フリーズする
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 */
export async function formatSpreadsheet(
  accessToken: string,
  spreadsheetId: string
): Promise<void> {
  try {
    const client = getSheetClient(accessToken);

    // シート情報を取得
    const spreadsheet = await client.spreadsheets.get({
      spreadsheetId,
    });

    const sheets = spreadsheet.data.sheets || [];
    const requests: sheets_v4.Schema$Request[] = [];

    // 各シートに対してフォーマットを適用
    for (const sheet of sheets) {
      const sheetId = sheet.properties?.sheetId;
      const sheetTitle = sheet.properties?.title;

      if (
        sheetId !== undefined &&
        (sheetTitle === 'Tasks' || sheetTitle === 'Projects')
      ) {
        // ヘッダー行を太字にする
        requests.push({
          repeatCell: {
            range: {
              sheetId,
              startRowIndex: 0,
              endRowIndex: 1,
            },
            cell: {
              userEnteredFormat: {
                textFormat: {
                  bold: true,
                },
                backgroundColor: {
                  red: 0.9,
                  green: 0.9,
                  blue: 0.9,
                },
              },
            },
            fields: 'userEnteredFormat(textFormat,backgroundColor)',
          },
        });

        // ヘッダー行をフリーズ
        requests.push({
          updateSheetProperties: {
            properties: {
              sheetId,
              gridProperties: {
                frozenRowCount: 1,
              },
            },
            fields: 'gridProperties.frozenRowCount',
          },
        });
      }
    }

    // フォーマットを適用
    if (requests.length > 0) {
      await batchUpdate(client, spreadsheetId, requests);
      console.log('Spreadsheet formatted successfully');
    }
  } catch (error) {
    console.error('Error formatting spreadsheet:', error);
    throw new Error(`Failed to format spreadsheet: ${error}`);
  }
}

/**
 * スプレッドシートの初期化とフォーマットを実行
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 */
export async function setupSpreadsheet(
  accessToken: string,
  spreadsheetId: string
): Promise<void> {
  await initializeSpreadsheet(accessToken, spreadsheetId);
  await formatSpreadsheet(accessToken, spreadsheetId);
}
