import { Task, TaskStatus } from '@/types/task';
import {
  getSheetClient,
  getSheetData,
  appendRow,
  updateRow,
  deleteRow,
} from '../google-sheets';

const TASKS_SHEET = 'Tasks';
const TASKS_RANGE = 'Tasks!A2:I'; // ヘッダー行（A1:I1）を除く全データ

/**
 * スプレッドシートの行データをTaskオブジェクトに変換
 * @param row - スプレッドシートの行データ（配列）
 * @param rowIndex - 行のインデックス（データ行の0始まり、実際のシート行は+2）
 * @returns Task オブジェクト
 */
function rowToTask(row: any[], rowIndex: number): Task {
  return {
    id: row[0] || '',
    title: row[1] || '',
    description: row[2] || '',
    status: (row[3] || 'todo') as TaskStatus,
    priority: row[4] || 'medium',
    projectId: row[5] || '',
    dueDate: row[6] || null,
    createdAt: row[7] || new Date().toISOString(),
    updatedAt: row[8] || new Date().toISOString(),
  };
}

/**
 * Taskオブジェクトをスプレッドシートの行データに変換
 * @param task - Task オブジェクト
 * @returns スプレッドシートの行データ（配列）
 */
function taskToRow(task: Task): any[] {
  return [
    task.id,
    task.title,
    task.description,
    task.status,
    task.priority,
    task.projectId,
    task.dueDate || '',
    task.createdAt,
    task.updatedAt,
  ];
}

/**
 * 全タスクを取得
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @returns タスクの配列
 */
export async function getAllTasks(
  accessToken: string,
  spreadsheetId: string
): Promise<Task[]> {
  try {
    const client = getSheetClient(accessToken);
    const rows = await getSheetData(client, spreadsheetId, TASKS_RANGE);

    return rows.map((row, index) => rowToTask(row, index));
  } catch (error) {
    console.error('Error getting all tasks:', error);
    throw new Error(`Failed to get all tasks: ${error}`);
  }
}

/**
 * IDでタスクを取得
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param taskId - タスクID
 * @returns タスク（見つからない場合は null）
 */
export async function getTaskById(
  accessToken: string,
  spreadsheetId: string,
  taskId: string
): Promise<Task | null> {
  try {
    const tasks = await getAllTasks(accessToken, spreadsheetId);
    return tasks.find((task) => task.id === taskId) || null;
  } catch (error) {
    console.error('Error getting task by id:', error);
    throw new Error(`Failed to get task by id: ${error}`);
  }
}

/**
 * タスクを作成
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param task - 作成するタスク（idは自動生成される）
 * @returns 作成されたタスク
 */
export async function createTask(
  accessToken: string,
  spreadsheetId: string,
  task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Task> {
  try {
    const client = getSheetClient(accessToken);
    const now = new Date().toISOString();

    // IDを生成（UUIDの代わりにタイムスタンプベースの簡易ID）
    const id = `task-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    const newTask: Task = {
      ...task,
      id,
      createdAt: now,
      updatedAt: now,
    };

    const row = taskToRow(newTask);
    await appendRow(client, spreadsheetId, `${TASKS_SHEET}!A:I`, row);

    return newTask;
  } catch (error) {
    console.error('Error creating task:', error);
    throw new Error(`Failed to create task: ${error}`);
  }
}

/**
 * タスクを更新
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param task - 更新するタスク
 * @returns 更新されたタスク
 */
export async function updateTask(
  accessToken: string,
  spreadsheetId: string,
  task: Task
): Promise<Task> {
  try {
    const client = getSheetClient(accessToken);
    const tasks = await getAllTasks(accessToken, spreadsheetId);

    const taskIndex = tasks.findIndex((t) => t.id === task.id);
    if (taskIndex === -1) {
      throw new Error(`Task with id ${task.id} not found`);
    }

    // updatedAtを更新
    const updatedTask: Task = {
      ...task,
      updatedAt: new Date().toISOString(),
    };

    // シート上の実際の行番号（ヘッダー行があるため+2）
    const sheetRow = taskIndex + 2;
    const range = `${TASKS_SHEET}!A${sheetRow}:I${sheetRow}`;
    const row = taskToRow(updatedTask);

    await updateRow(client, spreadsheetId, range, row);

    return updatedTask;
  } catch (error) {
    console.error('Error updating task:', error);
    throw new Error(`Failed to update task: ${error}`);
  }
}

/**
 * タスクを削除
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param taskId - 削除するタスクのID
 */
export async function deleteTask(
  accessToken: string,
  spreadsheetId: string,
  taskId: string
): Promise<void> {
  try {
    const client = getSheetClient(accessToken);
    const tasks = await getAllTasks(accessToken, spreadsheetId);

    const taskIndex = tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) {
      throw new Error(`Task with id ${taskId} not found`);
    }

    // シート上の実際の行番号（ヘッダー行があるため+1、0始まりなので実質+1のまま）
    const rowIndex = taskIndex + 1;

    await deleteRow(client, spreadsheetId, TASKS_SHEET, rowIndex);
  } catch (error) {
    console.error('Error deleting task:', error);
    throw new Error(`Failed to delete task: ${error}`);
  }
}

/**
 * ステータスでタスクをフィルタリング
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param status - タスクステータス
 * @returns フィルタリングされたタスクの配列
 */
export async function getTasksByStatus(
  accessToken: string,
  spreadsheetId: string,
  status: TaskStatus
): Promise<Task[]> {
  try {
    const tasks = await getAllTasks(accessToken, spreadsheetId);
    return tasks.filter((task) => task.status === status);
  } catch (error) {
    console.error('Error getting tasks by status:', error);
    throw new Error(`Failed to get tasks by status: ${error}`);
  }
}

/**
 * プロジェクトIDでタスクをフィルタリング
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param projectId - プロジェクトID
 * @returns フィルタリングされたタスクの配列
 */
export async function getTasksByProject(
  accessToken: string,
  spreadsheetId: string,
  projectId: string
): Promise<Task[]> {
  try {
    const tasks = await getAllTasks(accessToken, spreadsheetId);
    return tasks.filter((task) => task.projectId === projectId);
  } catch (error) {
    console.error('Error getting tasks by project:', error);
    throw new Error(`Failed to get tasks by project: ${error}`);
  }
}
