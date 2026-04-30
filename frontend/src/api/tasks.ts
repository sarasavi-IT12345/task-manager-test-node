import type { Task, CreateTaskPayload } from '../types/task';

const DEFAULT_API_BASE_URL = 'http://localhost:5000/api';
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, init);
  return handleResponse<T>(res);
}

export async function fetchTasks(): Promise<Task[]> {
  return requestJson<Task[]>('/tasks');
}

export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  return requestJson<Task>('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function deleteTask(id: string): Promise<{ message: string; task: Task }> {
  return requestJson<{ message: string; task: Task }>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
