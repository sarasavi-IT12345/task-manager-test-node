import { useState, useEffect, useCallback } from 'react';
import './App.css';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import { fetchTasks, createTask, toggleTask, deleteTask } from './api/tasks';
import type { Task } from './types/task';

type Filter = 'all' | 'active' | 'completed';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialising, setIsInitialising] = useState(true);
  const [globalError, setGlobalError] = useState('');

  // Load tasks on mount
  useEffect(() => {
    fetchTasks()
      .then(setTasks)
      .catch(() => setGlobalError('Could not connect to server. Make sure the backend is running.'))
      .finally(() => setIsInitialising(false));
  }, []);

  const handleAdd = useCallback(async (title: string) => {
    setIsLoading(true);
    setGlobalError('');
    try {
      const task = await createTask({ title });
      setTasks((prev) => [task, ...prev]);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to add task.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleToggle = useCallback(async (id: string) => {
    try {
      const updated = await toggleTask(id);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to update task.');
    }
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to delete task.');
    }
  }, []);

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <div>
            <h1 className="app-title">Task Manager</h1>
            <p className="app-subtitle">Stay organised, stay productive</p>
          </div>
        </div>
        <div className="stats-row">
          <span className="stat-badge stat-total">{tasks.length} Total</span>
          <span className="stat-badge stat-active">{activeCount} Active</span>
          <span className="stat-badge stat-done">{completedCount} Done</span>
        </div>
      </header>

      <main className="app-main">
        <section className="card input-card" aria-label="Add new task">
          <TaskInput onAdd={handleAdd} isLoading={isLoading} />
        </section>

        {globalError && (
          <div className="global-error" role="alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {globalError}
            <button className="dismiss-btn" onClick={() => setGlobalError('')} aria-label="Dismiss error">✕</button>
          </div>
        )}

        <section className="card list-card" aria-label="Task list">
          <div className="filter-row" role="tablist" aria-label="Filter tasks">
            {(['all', 'active', 'completed'] as Filter[]).map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                className={`filter-btn${filter === f ? ' active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {isInitialising ? (
            <div className="loading-state" role="status" aria-label="Loading tasks">
              <span className="spinner" aria-hidden="true" />
              <p>Loading tasks…</p>
            </div>
          ) : (
            <TaskList
              tasks={tasks}
              filter={filter}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>Task Manager &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

export default App;