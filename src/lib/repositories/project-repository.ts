import { Project } from '@/types/project';
import {
  getSheetClient,
  getSheetData,
  appendRow,
  updateRow,
  deleteRow,
} from '../google-sheets';

const PROJECTS_SHEET = 'Projects';
const PROJECTS_RANGE = 'Projects!A2:I'; // ヘッダー行（A1:I1）を除く全データ

/**
 * スプレッドシートの行データをProjectオブジェクトに変換
 * @param row - スプレッドシートの行データ（配列）
 * @param rowIndex - 行のインデックス（データ行の0始まり、実際のシート行は+2）
 * @returns Project オブジェクト
 */
function rowToProject(row: any[], rowIndex: number): Project {
  return {
    id: row[0] || '',
    name: row[1] || '',
    description: row[2] || '',
    color: row[3] || '#3B82F6',
    progress: parseFloat(row[4]) || 0,
    startDate: row[5] || new Date().toISOString(),
    endDate: row[6] || null,
    createdAt: row[7] || new Date().toISOString(),
    updatedAt: row[8] || new Date().toISOString(),
  };
}

/**
 * Projectオブジェクトをスプレッドシートの行データに変換
 * @param project - Project オブジェクト
 * @returns スプレッドシートの行データ（配列）
 */
function projectToRow(project: Project): any[] {
  return [
    project.id,
    project.name,
    project.description,
    project.color,
    project.progress,
    project.startDate,
    project.endDate || '',
    project.createdAt,
    project.updatedAt,
  ];
}

/**
 * 全プロジェクトを取得
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @returns プロジェクトの配列
 */
export async function getAllProjects(
  accessToken: string,
  spreadsheetId: string
): Promise<Project[]> {
  try {
    const client = getSheetClient(accessToken);
    const rows = await getSheetData(client, spreadsheetId, PROJECTS_RANGE);

    return rows.map((row, index) => rowToProject(row, index));
  } catch (error) {
    console.error('Error getting all projects:', error);
    throw new Error(`Failed to get all projects: ${error}`);
  }
}

/**
 * IDでプロジェクトを取得
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param projectId - プロジェクトID
 * @returns プロジェクト（見つからない場合は null）
 */
export async function getProjectById(
  accessToken: string,
  spreadsheetId: string,
  projectId: string
): Promise<Project | null> {
  try {
    const projects = await getAllProjects(accessToken, spreadsheetId);
    return projects.find((project) => project.id === projectId) || null;
  } catch (error) {
    console.error('Error getting project by id:', error);
    throw new Error(`Failed to get project by id: ${error}`);
  }
}

/**
 * プロジェクトを作成
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param project - 作成するプロジェクト（idは自動生成される）
 * @returns 作成されたプロジェクト
 */
export async function createProject(
  accessToken: string,
  spreadsheetId: string,
  project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Project> {
  try {
    const client = getSheetClient(accessToken);
    const now = new Date().toISOString();

    // IDを生成（UUIDの代わりにタイムスタンプベースの簡易ID）
    const id = `project-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    const newProject: Project = {
      ...project,
      id,
      createdAt: now,
      updatedAt: now,
    };

    const row = projectToRow(newProject);
    await appendRow(client, spreadsheetId, `${PROJECTS_SHEET}!A:I`, row);

    return newProject;
  } catch (error) {
    console.error('Error creating project:', error);
    throw new Error(`Failed to create project: ${error}`);
  }
}

/**
 * プロジェクトを更新
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param project - 更新するプロジェクト
 * @returns 更新されたプロジェクト
 */
export async function updateProject(
  accessToken: string,
  spreadsheetId: string,
  project: Project
): Promise<Project> {
  try {
    const client = getSheetClient(accessToken);
    const projects = await getAllProjects(accessToken, spreadsheetId);

    const projectIndex = projects.findIndex((p) => p.id === project.id);
    if (projectIndex === -1) {
      throw new Error(`Project with id ${project.id} not found`);
    }

    // updatedAtを更新
    const updatedProject: Project = {
      ...project,
      updatedAt: new Date().toISOString(),
    };

    // シート上の実際の行番号（ヘッダー行があるため+2）
    const sheetRow = projectIndex + 2;
    const range = `${PROJECTS_SHEET}!A${sheetRow}:I${sheetRow}`;
    const row = projectToRow(updatedProject);

    await updateRow(client, spreadsheetId, range, row);

    return updatedProject;
  } catch (error) {
    console.error('Error updating project:', error);
    throw new Error(`Failed to update project: ${error}`);
  }
}

/**
 * プロジェクトを削除
 * @param accessToken - アクセストークン
 * @param spreadsheetId - スプレッドシートID
 * @param projectId - 削除するプロジェクトのID
 */
export async function deleteProject(
  accessToken: string,
  spreadsheetId: string,
  projectId: string
): Promise<void> {
  try {
    const client = getSheetClient(accessToken);
    const projects = await getAllProjects(accessToken, spreadsheetId);

    const projectIndex = projects.findIndex((p) => p.id === projectId);
    if (projectIndex === -1) {
      throw new Error(`Project with id ${projectId} not found`);
    }

    // シート上の実際の行番号（ヘッダー行があるため+1、0始まりなので実質+1のまま）
    const rowIndex = projectIndex + 1;

    await deleteRow(client, spreadsheetId, PROJECTS_SHEET, rowIndex);
  } catch (error) {
    console.error('Error deleting project:', error);
    throw new Error(`Failed to delete project: ${error}`);
  }
}
