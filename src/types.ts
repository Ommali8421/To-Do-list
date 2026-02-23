export interface Task {
  id: string;
  text: string;
  completed: boolean;
  deadline?: string; // ISO string
  createdAt: number;
}

export type Theme = 'light' | 'dark';
