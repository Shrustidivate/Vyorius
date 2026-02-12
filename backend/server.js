const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { randomUUID } = require('crypto');

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

app.post('/reset', (_req, res) => {
  tasks = [];
  io.emit('sync:tasks', tasks);
  res.json({ ok: true });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

let tasks = [];

const normalizeStatus = (status) => {
  if (!status) return 'todo';
  if (status === 'in-progress' || status === 'inprogress') return 'in-progress';
  return status;
};

const nowIso = () => new Date().toISOString();

const buildTask = (payload = {}) => {
  const createdAt = payload.createdAt || nowIso();
  const updatedAt = payload.updatedAt || createdAt;

  return {
    id: payload.id || randomUUID(),
    title: payload.title || 'Untitled task',
    description: payload.description || '',
    status: normalizeStatus(payload.status) || 'todo',
    priority: payload.priority || 'Medium',
    category: payload.category || 'Feature',
    attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
    createdAt,
    updatedAt,
  };
};

const updateTask = (task, patch = {}) => ({
  ...task,
  ...patch,
  status: normalizeStatus(patch.status || task.status),
  attachments: Array.isArray(patch.attachments) ? patch.attachments : task.attachments,
  updatedAt: nowIso(),
});

io.on('connection', (socket) => {
  socket.emit('sync:tasks', tasks);

  socket.on('task:create', (payload) => {
    const task = buildTask(payload);
    tasks = [...tasks, task];
    io.emit('task:created', task);
  });

  socket.on('task:update', (payload) => {
    if (!payload?.id) return;
    let updated = null;
    tasks = tasks.map((task) => {
      if (task.id !== payload.id) return task;
      updated = updateTask(task, payload);
      return updated;
    });
    if (updated) io.emit('task:updated', updated);
  });

  socket.on('task:move', (payload) => {
    if (!payload?.id) return;
    let updated = null;
    tasks = tasks.map((task) => {
      if (task.id !== payload.id) return task;
      updated = updateTask(task, { status: payload.status });
      return updated;
    });
    if (updated) io.emit('task:moved', updated);
  });

  socket.on('task:delete', (payload) => {
    if (!payload?.id) return;
    const before = tasks.length;
    tasks = tasks.filter((task) => task.id !== payload.id);
    if (tasks.length !== before) io.emit('task:deleted', { id: payload.id });
  });
});

server.listen(PORT, () => {
  console.log(`Kanban WebSocket server listening on http://localhost:${PORT}`);
});
