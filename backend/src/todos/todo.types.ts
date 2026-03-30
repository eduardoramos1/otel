export type TodoPriority = 'low' | 'medium' | 'high';

export interface TodoItem {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  archived: boolean;
  priority: TodoPriority;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TodoStats {
  total: number;
  active: number;
  completed: number;
  archived: number;
  highPriority: number;
}
