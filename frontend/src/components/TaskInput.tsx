import { useState, useRef, type FormEvent, type KeyboardEvent } from 'react';

interface Props {
  onAdd: (title: string) => Promise<void>;
  isLoading: boolean;
}

export default function TaskInput({ onAdd, isLoading }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      inputRef.current?.focus();
      return;
    }
    if (trimmed.length > 200) {
      setError('Task title must be 200 characters or fewer.');
      return;
    }
    setError('');
    await onAdd(trimmed);
    setValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') return; // handled by form submit
    if (error) setError('');
  };

  return (
    <form className="task-input-form" onSubmit={handleSubmit} noValidate>
      <div className="input-row">
        <div className="input-wrapper">
          <span className="input-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </span>
          <input
            ref={inputRef}
            type="text"
            className={`task-input${error ? ' input-error' : ''}`}
            placeholder="What needs to be done?"
            value={value}
            maxLength={200}
            aria-label="New task title"
            aria-describedby={error ? 'input-error-msg' : undefined}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          className="add-btn"
          disabled={isLoading || value.trim().length === 0}
          aria-label="Add task"
        >
          {isLoading ? (
            <span className="btn-spinner" aria-hidden="true" />
          ) : (
            'Add Task'
          )}
        </button>
      </div>
      {error && (
        <p id="input-error-msg" className="input-error-msg" role="alert">
          {error}
        </p>
      )}
      <p className="char-counter" aria-live="polite">
        {value.length}/200
      </p>
    </form>
  );
}
