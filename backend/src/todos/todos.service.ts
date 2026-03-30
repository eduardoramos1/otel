import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTodoDto } from './dto/create-todo.dto';
import { ReorderTodoDto } from './dto/reorder-todo.dto';
import { TagDto } from './dto/tag.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodoItem, TodoPriority, TodoStats } from './todo.types';

@Injectable()
export class TodosService {
  private nextId = 4;
  private todos: TodoItem[] = [
    {
      id: 1,
      title: 'Estudar NestJS',
      description: 'Revisar controllers, providers e pipes',
      completed: false,
      archived: false,
      priority: 'high',
      tags: ['backend', 'estudo'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 2,
      title: 'Montar tela Angular',
      description: 'Criar tela simples com Bootstrap',
      completed: true,
      archived: false,
      priority: 'medium',
      tags: ['frontend'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 3,
      title: 'Separar pontos de instrumentacao',
      description: 'Mapear onde incluir telemetria depois',
      completed: false,
      archived: false,
      priority: 'high',
      tags: ['telemetria', 'planejamento'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  findAll(includeArchived = true): TodoItem[] {
    return includeArchived ? this.todos : this.todos.filter((todo) => !todo.archived);
  }

  findOne(id: number): TodoItem {
    return this.getTodoById(id);
  }

  create(dto: CreateTodoDto): TodoItem {
    const now = new Date().toISOString();
    const todo: TodoItem = {
      id: this.nextId++,
      title: dto.title.trim(),
      description: dto.description?.trim() ?? '',
      completed: false,
      archived: false,
      priority: dto.priority ?? 'medium',
      tags: this.normalizeTags(dto.tags ?? []),
      createdAt: now,
      updatedAt: now,
    };

    this.todos.unshift(todo);
    return todo;
  }

  update(id: number, dto: UpdateTodoDto): TodoItem {
    const todo = this.getTodoById(id);

    if (dto.title !== undefined) {
      todo.title = dto.title.trim();
    }

    if (dto.description !== undefined) {
      todo.description = dto.description.trim();
    }

    if (dto.completed !== undefined) {
      todo.completed = dto.completed;
    }

    if (dto.archived !== undefined) {
      todo.archived = dto.archived;
    }

    if (dto.priority !== undefined) {
      todo.priority = dto.priority;
    }

    if (dto.tags !== undefined) {
      todo.tags = this.normalizeTags(dto.tags);
    }

    todo.updatedAt = new Date().toISOString();
    return todo;
  }

  remove(id: number): { removedId: number } {
    const index = this.todos.findIndex((todo) => todo.id === id);

    if (index === -1) {
      throw new NotFoundException(`Todo ${id} nao encontrado`);
    }

    this.todos.splice(index, 1);
    return { removedId: id };
  }

  toggleCompletion(id: number): TodoItem {
    const todo = this.getTodoById(id);
    todo.completed = !todo.completed;
    todo.updatedAt = new Date().toISOString();
    return todo;
  }

  markAllCompleted(): TodoItem[] {
    return this.bulkUpdate((todo) => {
      todo.completed = true;
    });
  }

  reopenAll(): TodoItem[] {
    return this.bulkUpdate((todo) => {
      todo.completed = false;
    });
  }

  archiveCompleted(): TodoItem[] {
    return this.bulkUpdate(
      (todo) => {
        todo.archived = true;
      },
      (todo) => todo.completed && !todo.archived,
    );
  }

  restoreArchived(): TodoItem[] {
    return this.bulkUpdate(
      (todo) => {
        todo.archived = false;
      },
      (todo) => todo.archived,
    );
  }

  clearCompleted(): { removedCount: number } {
    const before = this.todos.length;
    this.todos = this.todos.filter((todo) => !todo.completed);
    return { removedCount: before - this.todos.length };
  }

  setPriority(id: number, priority: TodoPriority): TodoItem {
    const todo = this.getTodoById(id);
    todo.priority = priority;
    todo.updatedAt = new Date().toISOString();
    return todo;
  }

  addTag(id: number, dto: TagDto): TodoItem {
    const todo = this.getTodoById(id);
    const normalizedTag = dto.tag.trim().toLowerCase();

    if (!todo.tags.includes(normalizedTag)) {
      todo.tags.push(normalizedTag);
      todo.updatedAt = new Date().toISOString();
    }

    return todo;
  }

  removeTag(id: number, tag: string): TodoItem {
    const todo = this.getTodoById(id);
    todo.tags = todo.tags.filter((item) => item !== tag.toLowerCase());
    todo.updatedAt = new Date().toISOString();
    return todo;
  }

  duplicate(id: number): TodoItem {
    const source = this.getTodoById(id);
    return this.create({
      title: `${source.title} (copia)`,
      description: source.description,
      priority: source.priority,
      tags: [...source.tags],
    });
  }

  reorder(id: number, dto: ReorderTodoDto): TodoItem[] {
    const currentIndex = this.todos.findIndex((todo) => todo.id === id);

    if (currentIndex === -1) {
      throw new NotFoundException(`Todo ${id} nao encontrado`);
    }

    const [todo] = this.todos.splice(currentIndex, 1);
    const targetIndex = Math.min(dto.targetIndex, this.todos.length);
    this.todos.splice(targetIndex, 0, todo);
    todo.updatedAt = new Date().toISOString();
    return this.todos;
  }

  search(query: string): TodoItem[] {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return this.findAll(false);
    }

    return this.todos.filter((todo) => {
      const haystack = [
        todo.title,
        todo.description,
        todo.priority,
        ...todo.tags,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalized);
    });
  }

  getStats(): TodoStats {
    return this.todos.reduce<TodoStats>(
      (stats, todo) => {
        stats.total += 1;

        if (todo.archived) {
          stats.archived += 1;
        }

        if (todo.completed) {
          stats.completed += 1;
        } else {
          stats.active += 1;
        }

        if (todo.priority === 'high') {
          stats.highPriority += 1;
        }

        return stats;
      },
      {
        total: 0,
        active: 0,
        completed: 0,
        archived: 0,
        highPriority: 0,
      },
    );
  }

  getSummary() {
    const stats = this.getStats();

    return {
      stats,
      latestCreated: this.todos[0] ?? null,
      completionRate: stats.total === 0 ? 0 : Number(((stats.completed / stats.total) * 100).toFixed(2)),
      availablePriorities: ['low', 'medium', 'high'],
    };
  }

  seedSampleData(): TodoItem[] {
    const samples: CreateTodoDto[] = [
      {
        title: 'Instrumentar controller depois',
        description: 'Adicionar spans e logs em uma etapa futura',
        priority: 'medium',
        tags: ['telemetria'],
      },
      {
        title: 'Comparar metodos do service',
        description: 'Avaliar pontos de entrada e saida para eventos',
        priority: 'high',
        tags: ['analise', 'backend'],
      },
    ];

    return samples.map((sample) => this.create(sample));
  }

  private getTodoById(id: number): TodoItem {
    const todo = this.todos.find((item) => item.id === id);

    if (!todo) {
      throw new NotFoundException(`Todo ${id} nao encontrado`);
    }

    return todo;
  }

  private normalizeTags(tags: string[]): string[] {
    return [...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
  }

  private bulkUpdate(
    handler: (todo: TodoItem) => void,
    predicate: (todo: TodoItem) => boolean = () => true,
  ): TodoItem[] {
    const updatedAt = new Date().toISOString();

    this.todos.forEach((todo) => {
      if (!predicate(todo)) {
        return;
      }

      handler(todo);
      todo.updatedAt = updatedAt;
    });

    return this.todos;
  }
}
