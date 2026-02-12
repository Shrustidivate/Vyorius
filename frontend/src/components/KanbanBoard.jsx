import { useEffect, useMemo, useState } from 'react';
import { socket } from '../lib/socket.js';
import {
  STATUS_OPTIONS,
  addTask,
  createTask,
  deleteTask,
  groupByStatus,
  moveTask,
  updateTask,
} from '../lib/taskReducer.js';
import Column from './Column.jsx';
import ProgressChart from './ProgressChart.jsx';
import TaskForm from './TaskForm.jsx';

export default function KanbanBoard() {
  const [tasks, setTasks] = useState([]);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    const handleSync = (incoming) => {
      setTasks(Array.isArray(incoming) ? incoming : []);
      setSynced(true);
    };

    const handleCreated = (task) => {
      setTasks((current) => addTask(current, task));
    };

    const handleUpdated = (task) => {
      setTasks((current) => updateTask(current, task));
    };

    const handleMoved = (task) => {
      setTasks((current) => updateTask(current, task));
    };

    const handleDeleted = (payload) => {
      setTasks((current) => deleteTask(current, payload?.id));
    };

    socket.on('sync:tasks', handleSync);
    socket.on('task:created', handleCreated);
    socket.on('task:updated', handleUpdated);
    socket.on('task:moved', handleMoved);
    socket.on('task:deleted', handleDeleted);

    return () => {
      socket.off('sync:tasks', handleSync);
      socket.off('task:created', handleCreated);
      socket.off('task:updated', handleUpdated);
      socket.off('task:moved', handleMoved);
      socket.off('task:deleted', handleDeleted);
    };
  }, []);

  const grouped = useMemo(() => groupByStatus(tasks), [tasks]);

  const handleCreate = (draft) => {
    const task = createTask(draft);
    setTasks((current) => addTask(current, task));
    socket.emit('task:create', task);
  };

  const handleUpdate = (patch) => {
    setTasks((current) => updateTask(current, patch));
    socket.emit('task:update', patch);
  };

  const handleMove = (id, status) => {
    setTasks((current) => moveTask(current, id, status));
    socket.emit('task:move', { id, status });
  };

  const handleDelete = (id) => {
    setTasks((current) => deleteTask(current, id));
    socket.emit('task:delete', { id });
  };

  return (
    <main className="board-shell">
      <section className="panel-row">
        <TaskForm onCreate={handleCreate} />
        <ProgressChart tasks={tasks} />
      </section>

      <section className="columns" data-testid="board-columns">
        {STATUS_OPTIONS.map((option) => (
          <Column
            key={option.key}
            status={option.key}
            title={option.label}
            tasks={grouped[option.key]}
            onMove={handleMove}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        ))}
      </section>

      {!synced && (
        <div className="loading-overlay" data-testid="loading-indicator">
          Syncing with server...
        </div>
      )}
    </main>
  );
}
