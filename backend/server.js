'use strict';

const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;

// In-memory task store
/** @type {Array<{id: string, title: string, completed: boolean, createdAt: string}>} */
let tasks = [];

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type'],
  })
);

// Input sanitisation helper — strips HTML to prevent stored XSS
function sanitiseTitle(raw) {
  return String(raw)
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .trim();
}

// GET /api/tasks — list all tasks (newest first)
app.get('/api/tasks', (_req, res) => {
  const sorted = [...tasks].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(sorted);
});

// POST /api/tasks — create a task
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Task title is required.' });
  }

  if (title.trim().length > 200) {
    return res.status(400).json({ error: 'Task title must be 200 characters or fewer.' });
  }

  const task = {
    id: uuidv4(),
    title: sanitiseTitle(title),
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  res.status(201).json(task);
});

// PATCH /api/tasks/:id — toggle completion
app.patch('/api/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  task.completed = !task.completed;
  res.json(task);
});

// DELETE /api/tasks/:id — remove a task
app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  tasks.splice(index, 1);
  res.status(204).send();
});

// 404 for unknown routes
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.listen(PORT, () => {
  console.log(`Task Manager API running on http://localhost:${PORT}`);
});
