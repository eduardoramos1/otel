import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { CreateTodoDto } from './dto/create-todo.dto';
import { ReorderTodoDto } from './dto/reorder-todo.dto';
import { TagDto } from './dto/tag.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodoPriority } from './todo.types';
import { TodosService } from './todos.service';

@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  findAll(@Query('includeArchived') includeArchived?: string) {
    const parsedIncludeArchived = includeArchived === undefined ? true : includeArchived === 'true';

    return this.todosService.findAll(parsedIncludeArchived);
  }

  @Get('summary')
  getSummary() {
    return this.todosService.getSummary();
  }

  @Get('stats')
  getStats() {
    return this.todosService.getStats();
  }

  @Get('search')
  search(@Query('q') query = '') {
    return this.todosService.search(query);
  }

  @Post('seed')
  seed() {
    return this.todosService.seedSampleData();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.todosService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTodoDto) {
    return this.todosService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTodoDto) {
    return this.todosService.update(id, dto);
  }

  @Patch(':id/toggle')
  toggle(@Param('id', ParseIntPipe) id: number) {
    return this.todosService.toggleCompletion(id);
  }

  @Patch('actions/complete-all')
  completeAll() {
    return this.todosService.markAllCompleted();
  }

  @Patch('actions/reopen-all')
  reopenAll() {
    return this.todosService.reopenAll();
  }

  @Patch('actions/archive-completed')
  archiveCompleted() {
    return this.todosService.archiveCompleted();
  }

  @Patch('actions/restore-archived')
  restoreArchived() {
    return this.todosService.restoreArchived();
  }

  @Delete('actions/clear-completed')
  clearCompleted() {
    return this.todosService.clearCompleted();
  }

  @Patch(':id/priority/:priority')
  setPriority(
    @Param('id', ParseIntPipe) id: number,
    @Param('priority') priority: TodoPriority,
  ) {
    return this.todosService.setPriority(id, priority);
  }

  @Post(':id/tags')
  addTag(@Param('id', ParseIntPipe) id: number, @Body() dto: TagDto) {
    return this.todosService.addTag(id, dto);
  }

  @Delete(':id/tags/:tag')
  removeTag(@Param('id', ParseIntPipe) id: number, @Param('tag') tag: string) {
    return this.todosService.removeTag(id, tag);
  }

  @Post(':id/duplicate')
  duplicate(@Param('id', ParseIntPipe) id: number) {
    return this.todosService.duplicate(id);
  }

  @Patch(':id/reorder')
  reorder(@Param('id', ParseIntPipe) id: number, @Body() dto: ReorderTodoDto) {
    return this.todosService.reorder(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.todosService.remove(id);
  }
}
