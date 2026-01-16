export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  progress: number;
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}
