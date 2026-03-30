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

export interface TodoSummary {
  stats: TodoStats;
  latestCreated: TodoItem | null;
  completionRate: number;
  availablePriorities: TodoPriority[];
}

export interface CreateTodoPayload {
  title: string;
  description?: string;
  priority?: TodoPriority;
  tags?: string[];
}
