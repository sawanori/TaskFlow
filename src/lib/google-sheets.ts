import { google, sheets_v4 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

/**
 * OAuth2Client を使用してシートクライアントを取得
 * @param accessToken - アクセストークン
 * @returns Google Sheets API クライアント
 */
export function getSheetClient(accessToken: string): sheets_v4.Sheets {
  const oauth2Client = new OAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  return google.sheets({ version: 'v4', auth: oauth2Client });
}

/**
 * スプレッドシートからデータを取得
 * @param client - Google Sheets クライアント
 * @param spreadsheetId - スプレッドシートID
 * @param range - 範囲（例: 'Tasks!A2:I'）
 * @returns データの配列（各行が配列）
 */
export async function getSheetData(
  client: sheets_v4.Sheets,
  spreadsheetId: string,
  range: string
): Promise<any[][]> {
  try {
    const response = await client.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    return response.data.values || [];
  } catch (error) {
    console.error('Error getting sheet data:', error);
    throw new Error(`Failed to get sheet data: ${error}`);
  }
}

/**
 * スプレッドシートに行を追加
 * @param client - Google Sheets クライアント
 * @param spreadsheetId - スプレッドシートID
 * @param range - 範囲（例: 'Tasks!A:I'）
 * @param values - 追加する値の配列
 */
export async function appendRow(
  client: sheets_v4.Sheets,
  spreadsheetId: string,
  range: string,
  values: any[]
): Promise<void> {
  try {
    await client.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [values],
      },
    });
  } catch (error) {
    console.error('Error appending row:', error);
    throw new Error(`Failed to append row: ${error}`);
  }
}

/**
 * スプレッドシートの行を更新
 * @param client - Google Sheets クライアント
 * @param spreadsheetId - スプレッドシートID
 * @param range - 範囲（例: 'Tasks!A2:I2'）
 * @param values - 更新する値の配列
 */
export async function updateRow(
  client: sheets_v4.Sheets,
  spreadsheetId: string,
  range: string,
  values: any[]
): Promise<void> {
  try {
    await client.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [values],
      },
    });
  } catch (error) {
    console.error('Error updating row:', error);
    throw new Error(`Failed to update row: ${error}`);
  }
}

/**
 * スプレッドシートから行を削除
 * @param client - Google Sheets クライアント
 * @param spreadsheetId - スプレッドシートID
 * @param sheetName - シート名
 * @param rowIndex - 削除する行のインデックス（0始まり）
 */
export async function deleteRow(
  client: sheets_v4.Sheets,
  spreadsheetId: string,
  sheetName: string,
  rowIndex: number
): Promise<void> {
  try {
    // シートIDを取得
    const sheetMetadata = await client.spreadsheets.get({
      spreadsheetId,
    });

    const sheet = sheetMetadata.data.sheets?.find(
      (s) => s.properties?.title === sheetName
    );

    if (!sheet || !sheet.properties?.sheetId) {
      throw new Error(`Sheet "${sheetName}" not found`);
    }

    const sheetId = sheet.properties.sheetId;

    // 行を削除
    await client.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId,
                dimension: 'ROWS',
                startIndex: rowIndex,
                endIndex: rowIndex + 1,
              },
            },
          },
        ],
      },
    });
  } catch (error) {
    console.error('Error deleting row:', error);
    throw new Error(`Failed to delete row: ${error}`);
  }
}

/**
 * スプレッドシートのバッチ更新
 * NOTE: レート制限対策として、複数の更新操作を一括で実行する
 * Google Sheets API のレート制限: 100 requests per 100 seconds per user
 *
 * @param client - Google Sheets クライアント
 * @param spreadsheetId - スプレッドシートID
 * @param requests - バッチリクエストの配列
 */
export async function batchUpdate(
  client: sheets_v4.Sheets,
  spreadsheetId: string,
  requests: sheets_v4.Schema$Request[]
): Promise<void> {
  try {
    await client.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests,
      },
    });
  } catch (error) {
    console.error('Error in batch update:', error);
    throw new Error(`Failed to batch update: ${error}`);
  }
}

/**
 * デバウンス用ユーティリティ
 * レート制限対策として、連続した呼び出しを遅延させる
 *
 * @param func - 実行する関数
 * @param wait - 待機時間（ミリ秒）
 * @returns デバウンスされた関数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}
