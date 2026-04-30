import type { Task } from '../types/task';

interface Props {
  task: Task;
  onDelete: (id: string) => Promise<void>;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TaskItem({ task, onDelete }: Props) {
  return (
    <li className="task-item">
      <div className="task-content">
        <span className="task-title">{task.title}</span>
        <span className="task-date">{formatDate(task.createdAt)}</span>
      </div>

      <button
        className="delete-btn"
        onClick={() => void onDelete(task.id)}
        aria-label={`Delete task "${task.title}"`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3,6 5,6 21,6" />
          <path d="M19,6l-1,14H6L5,6" />
          <path d="M10,11v6M14,11v6" />
          <path d="M9,6V4h6v2" />
        </svg>
      </button>
    </li>
  );
}
