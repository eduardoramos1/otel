import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateTodoPayload, TodoItem, TodoSummary } from './todo.model';
import { TodosApiService } from './todos-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <main class="app-shell py-5">
      <div class="container">
        <div class="row g-4 align-items-start">
          <div class="col-lg-4">
            <div class="card rounded-4">
              <div class="card-body p-4">
                <p class="text-uppercase text-primary fw-semibold mb-2">Angular + NestJS</p>
                <h1 class="h3 mb-3">Todo List para estudo de integrações</h1>
                <p class="text-secondary mb-4">
                  A API expõe vários endpoints para facilitar sua futura instrumentação de telemetria.
                </p>

                <form [formGroup]="todoForm" (ngSubmit)="createTodo()" class="d-grid gap-3">
                  <div>
                    <label class="form-label">Título</label>
                    <input class="form-control" formControlName="title" placeholder="Ex.: revisar spans do controller">
                  </div>

                  <div>
                    <label class="form-label">Descrição</label>
                    <textarea class="form-control" rows="3" formControlName="description"></textarea>
                  </div>

                  <div>
                    <label class="form-label">Prioridade</label>
                    <select class="form-select" formControlName="priority">
                      <option value="low">Baixa</option>
                      <option value="medium">Média</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>

                  <div>
                    <label class="form-label">Tags</label>
                    <input class="form-control" formControlName="tags" placeholder="backend, angular, estudo">
                  </div>

                  <button class="btn btn-primary" type="submit" [disabled]="todoForm.invalid || loading">
                    Criar tarefa
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div class="col-lg-8">
            <div class="card rounded-4 mb-4">
              <div class="card-body p-4">
                <div class="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4">
                  <div>
                    <p class="text-uppercase text-secondary fw-semibold mb-1">Resumo da API</p>
                    <h2 class="h4 mb-0">Tarefas e métricas</h2>
                  </div>

                  <div class="d-flex flex-wrap gap-2">
                    <button class="btn btn-outline-primary btn-sm" (click)="seedData()">Popular exemplos</button>
                    <button class="btn btn-outline-secondary btn-sm" (click)="completeAll()">Concluir todas</button>
                    <button class="btn btn-outline-secondary btn-sm" (click)="reopenAll()">Reabrir todas</button>
                    <button class="btn btn-outline-danger btn-sm" (click)="archiveCompleted()">Arquivar concluídas</button>
                  </div>
                </div>

                <div class="row g-3" *ngIf="summary">
                  <div class="col-md-3" *ngFor="let metric of metrics">
                    <div class="rounded-4 p-3 bg-light h-100">
                      <div class="text-secondary small">{{ metric.label }}</div>
                      <div class="display-6 fw-semibold">{{ metric.value }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="card rounded-4">
              <div class="card-body p-4">
                <div class="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4">
                  <div>
                    <h2 class="h4 mb-1">Lista de tarefas</h2>
                    <p class="text-secondary mb-0">Ações simples na UI e vários métodos no backend para você explorar.</p>
                  </div>

                  <button class="btn btn-outline-danger btn-sm" (click)="clearCompleted()">
                    Limpar concluídas
                  </button>
                </div>

                <div *ngIf="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>

                <div *ngIf="!todos.length" class="text-secondary py-4 text-center">
                  Nenhuma tarefa disponível.
                </div>

                <div class="d-grid gap-3">
                  <article class="border rounded-4 p-3 bg-white" *ngFor="let todo of todos">
                    <div class="d-flex flex-wrap gap-3 justify-content-between align-items-start">
                      <div class="d-flex gap-3">
                        <input
                          class="form-check-input mt-1"
                          type="checkbox"
                          [checked]="todo.completed"
                          (change)="toggleTodo(todo.id)"
                        >

                        <div>
                          <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                            <h3 class="h5 mb-0" [class.text-decoration-line-through]="todo.completed">
                              {{ todo.title }}
                            </h3>
                            <span class="badge text-bg-primary priority-pill">{{ getPriorityLabel(todo.priority) }}</span>
                            <span class="badge text-bg-success" *ngIf="todo.completed">Concluída</span>
                          </div>

                          <p class="text-secondary mb-2">{{ todo.description || 'Sem descrição.' }}</p>

                          <div class="d-flex flex-wrap gap-2">
                            <span class="badge rounded-pill text-bg-light" *ngFor="let tag of todo.tags">
                              #{{ tag }}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div class="d-flex gap-2">
                        <button class="btn btn-outline-secondary btn-sm" (click)="duplicateTodo(todo.id)">Duplicar</button>
                        <button class="btn btn-outline-danger btn-sm" (click)="deleteTodo(todo.id)">Excluir</button>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  `,
})
export class AppComponent {
  private readonly fb = inject(FormBuilder);
  private readonly todosApi = inject(TodosApiService);

  readonly todoForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.maxLength(300)]],
    priority: ['medium' as const, [Validators.required]],
    tags: [''],
  });

  todos: TodoItem[] = [];
  summary: TodoSummary | null = null;
  loading = false;
  errorMessage = '';

  get metrics() {
    if (!this.summary) {
      return [];
    }

    return [
      { label: 'Total', value: this.summary.stats.total },
      { label: 'Ativas', value: this.summary.stats.active },
      { label: 'Concluídas', value: this.summary.stats.completed },
      { label: 'Taxa', value: `${this.summary.completionRate}%` },
    ];
  }

  constructor() {
    this.refreshData();
  }

  createTodo(): void {
    if (this.todoForm.invalid) {
      return;
    }

    const rawValue = this.todoForm.getRawValue();
    const payload: CreateTodoPayload = {
      title: rawValue.title,
      description: rawValue.description,
      priority: rawValue.priority,
      tags: rawValue.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    this.runRequest(this.todosApi.createTodo(payload), () => {
      this.todoForm.reset({
        title: '',
        description: '',
        priority: 'medium',
        tags: '',
      });
    });
  }

  toggleTodo(id: number): void {
    this.runRequest(this.todosApi.toggleTodo(id));
  }

  deleteTodo(id: number): void {
    this.runRequest(this.todosApi.deleteTodo(id));
  }

  duplicateTodo(id: number): void {
    this.runRequest(this.todosApi.duplicateTodo(id));
  }

  archiveCompleted(): void {
    this.runRequest(this.todosApi.archiveCompleted());
  }

  clearCompleted(): void {
    this.runRequest(this.todosApi.clearCompleted());
  }

  completeAll(): void {
    this.runRequest(this.todosApi.completeAll());
  }

  reopenAll(): void {
    this.runRequest(this.todosApi.reopenAll());
  }

  seedData(): void {
    this.runRequest(this.todosApi.seed());
  }

  getPriorityLabel(priority: TodoItem['priority']): string {
    switch (priority) {
      case 'high':
        return 'Alta';
      case 'low':
        return 'Baixa';
      default:
        return 'Média';
    }
  }

  private refreshData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.todosApi.getTodos().subscribe({
      next: (todos) => {
        this.todos = todos;
        this.todosApi.getSummary().subscribe({
          next: (summary) => {
            this.summary = summary;
            this.loading = false;
          },
          error: () => {
            this.errorMessage = 'Nao foi possivel carregar o resumo da API.';
            this.loading = false;
          },
        });
      },
      error: () => {
        this.errorMessage = 'Nao foi possivel carregar a lista. Verifique se a API esta rodando.';
        this.loading = false;
      },
    });
  }

  private runRequest(request$: { subscribe: (handlers: { next: () => void; error: () => void }) => void }, onSuccess?: () => void): void {
    this.loading = true;
    this.errorMessage = '';

    request$
      .subscribe({
        next: () => {
          onSuccess?.();
          this.refreshData();
        },
        error: () => {
          this.errorMessage = 'A operacao falhou. Verifique se a API Nest esta disponivel.';
          this.loading = false;
        },
      });
  }
}
