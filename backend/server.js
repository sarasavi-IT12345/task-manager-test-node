'use strict';

const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;
const MAX_TASK_TITLE_LENGTH = 200;
const DEV_ORIGIN_REGEX = /^http:\/\/localhost:\d+$/;

// In-memory task store
/** @type {Array<{id: string, title: string, createdAt: string}>} */
const tasks = [];

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: [DEV_ORIGIN_REGEX],
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type'],
  })
);

// Input sanitisation — strips HTML to prevent stored XSS
function sanitiseTitle(raw) {
  return String(raw)
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .trim();
}

function validateTitle(title) {
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return 'Task title is required.';
  }

  if (title.trim().length > MAX_TASK_TITLE_LENGTH) {
    return `Task title must be ${MAX_TASK_TITLE_LENGTH} characters or fewer.`;
  }

  return null;
}

// GET /api/tasks — return all tasks, newest first
app.get('/api/tasks', (_req, res) => {
  const sorted = [...tasks].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(sorted);
});

// POST /api/tasks — create and return a new task
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;
  const validationError = validateTitle(title);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const task = {
    id: uuidv4(),
    title: sanitiseTitle(title),
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  res.status(201).json(task);
});

// DELETE /api/tasks/:id — remove a task and return JSON response
app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex((t) => t.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  const [removedTask] = tasks.splice(index, 1);
  return res.json({ message: 'Task deleted successfully.', task: removedTask });
});

// 404 for unknown routes
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.listen(PORT, () => {
  console.log(`Task Manager API running on http://localhost:${PORT}`);
});
