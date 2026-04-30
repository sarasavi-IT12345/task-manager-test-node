import type { Task } from '../types/task';
import TaskItem from './TaskItem';

interface Props {
  tasks: Task[];
  onDelete: (id: string) => Promise<void>;
}
export default function TaskList({ tasks, onDelete }: Props) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state" role="status">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <line x1="9" y1="9" x2="15" y2="9" />
          <line x1="9" y1="13" x2="13" y2="13" />
        </svg>
        <p>
          No tasks yet. Add one above!
        </p>
      </div>
    );
  }

  return (
    <ul className="task-list" role="list" aria-label="Task list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
