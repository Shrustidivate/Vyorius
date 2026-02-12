export const STATUS_OPTIONS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

export const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];
export const CATEGORY_OPTIONS = ['Bug', 'Feature', 'Enhancement'];

const normalizeStatus = (status = 'todo') => {
  if (status === 'inprogress') return 'in-progress';
  return status;
};

export const createTask = (payload = {}) => {
  const createdAt = payload.createdAt || new Date().toISOString();
  return {
    id: payload.id || crypto.randomUUID(),
    title: payload.title?.trim() || 'Untitled task',
    description: payload.description?.trim() || '',
    status: normalizeStatus(payload.status || 'todo'),
    priority: payload.priority || 'Medium',
    category: payload.category || 'Feature',
    attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
    createdAt,
    updatedAt: payload.updatedAt || createdAt,
  };
};

export const addTask = (tasks, task) => {
  if (!task?.id) return tasks;
  const exists = tasks.some((entry) => entry.id === task.id);
  if (exists) {
    return tasks.map((entry) => (entry.id === task.id ? task : entry));
  }
  return [...tasks, task];
};

export const updateTask = (tasks, patch) => {
  if (!patch?.id) return tasks;
  return tasks.map((task) =>
    task.id === patch.id
      ? {
          ...task,
          ...patch,
          status: normalizeStatus(patch.status || task.status),
          attachments: Array.isArray(patch.attachments) ? patch.attachments : task.attachments,
          updatedAt: new Date().toISOString(),
        }
      : task
  );
};

export const moveTask = (tasks, id, status) => {
  if (!id) return tasks;
  return tasks.map((task) =>
    task.id === id ? { ...task, status: normalizeStatus(status), updatedAt: new Date().toISOString() } : task
  );
};

export const deleteTask = (tasks, id) => {
  if (!id) return tasks;
  return tasks.filter((task) => task.id !== id);
};

export const groupByStatus = (tasks) => {
  return tasks.reduce(
    (acc, task) => {
      const key = normalizeStatus(task.status || 'todo');
      acc[key] = acc[key] || [];
      acc[key].push(task);
      return acc;
    },
    { 'todo': [], 'in-progress': [], 'done': [] }
  );
};
