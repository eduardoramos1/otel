import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CreateTodoPayload, TodoItem, TodoSummary } from './todo.model';

@Injectable({ providedIn: 'root' })
export class TodosApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api/todos';

  getTodos() {
    return this.http.get<TodoItem[]>(`${this.baseUrl}?includeArchived=false`);
  }

  getSummary() {
    return this.http.get<TodoSummary>(`${this.baseUrl}/summary`);
  }

  createTodo(payload: CreateTodoPayload) {
    return this.http.post<TodoItem>(this.baseUrl, payload);
  }

  toggleTodo(id: number) {
    return this.http.patch<TodoItem>(`${this.baseUrl}/${id}/toggle`, {});
  }

  deleteTodo(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  duplicateTodo(id: number) {
    return this.http.post<TodoItem>(`${this.baseUrl}/${id}/duplicate`, {});
  }

  archiveCompleted() {
    return this.http.patch<TodoItem[]>(`${this.baseUrl}/actions/archive-completed`, {});
  }

  clearCompleted() {
    return this.http.delete<{ removedCount: number }>(`${this.baseUrl}/actions/clear-completed`);
  }

  completeAll() {
    return this.http.patch<TodoItem[]>(`${this.baseUrl}/actions/complete-all`, {});
  }

  reopenAll() {
    return this.http.patch<TodoItem[]>(`${this.baseUrl}/actions/reopen-all`, {});
  }

  seed() {
    return this.http.post<TodoItem[]>(`${this.baseUrl}/seed`, {});
  }
}
