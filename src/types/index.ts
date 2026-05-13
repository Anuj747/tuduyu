export type TaskStatus = 'todo' | 'inprogress' | 'done';

export interface Task {
  id: number;
  projectId?: number | null;
  title: string;
  description: string;
  deadline: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  status: TaskStatus;
  tags: string[];
  progress: number;
  createdAt: number;
}

export type FilterTab = 'all' | 'active' | 'completed' | 'high';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface User {
  id?: string;
  username: string;
  email?: string;
  createdAt: number;
}

export interface Project {
  id: number;
  name: string;
  createdAt: number;
}
