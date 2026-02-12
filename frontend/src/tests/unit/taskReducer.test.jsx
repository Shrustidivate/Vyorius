import { describe, expect, it } from 'vitest';
import { addTask, createTask, deleteTask, moveTask, updateTask } from '../../lib/taskReducer.js';

describe('taskReducer helpers', () => {
  it('adds a task', () => {
    const task = createTask({ title: 'Test' });
    const result = addTask([], task);
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Test');
  });

  it('updates a task', () => {
    const task = createTask({ title: 'Old' });
    const updated = updateTask([task], { id: task.id, title: 'New' });
    expect(updated[0].title).toBe('New');
  });

  it('moves a task', () => {
    const task = createTask({ title: 'Move', status: 'todo' });
    const moved = moveTask([task], task.id, 'done');
    expect(moved[0].status).toBe('done');
  });

  it('deletes a task', () => {
    const task = createTask({ title: 'Delete' });
    const remaining = deleteTask([task], task.id);
    expect(remaining).toHaveLength(0);
  });
});
