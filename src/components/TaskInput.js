import { useState, useRef, useEffect } from 'react';
import Icon from './Icon';
import { CATEGORIES, PRIORITIES } from '../utils/taskUtils';
import styles from './TaskInput.module.css';

const MAX_LENGTH = 140;

/**
 * TaskInput – a CONTROLLED form for creating a task.
 *
 * Local state (useState) holds what the user is typing. The parent only
 * learns about the task when the form is submitted, via the onAdd prop
 * ("lifting state up" through a callback).
 *
 * Props:
 *   onAdd(taskData)  called with { text, category, priority, dueDate }
 *   defaultCategory  pre-selects the category currently being viewed
 */
export default function TaskInput({ onAdd, defaultCategory = 'work' }) {
  const [text, setText] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  // When the user opens a category in the sidebar, new tasks default to it
  useEffect(() => {
    setCategory(defaultCategory);
  }, [defaultCategory]);

  const handleSubmit = (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    if (text.trim() === '') {
      setError('Please type a task first.');
      inputRef.current?.focus();
      return;
    }
    onAdd({ text, category, priority, dueDate });
    setText('');
    setDueDate('');
    setError('');
    inputRef.current?.focus();
  };

  return (
    <form className={styles.card} onSubmit={handleSubmit} aria-label="Add a new task" noValidate>
      <div className={styles.row}>
        <span className={styles.plus} aria-hidden="true">
          <Icon name="plus" size={18} strokeWidth={2.5} />
        </span>
        <label htmlFor="new-task" className="visually-hidden">
          Task description
        </label>
        <input
          id="new-task"
          ref={inputRef}
          className={styles.input}
          type="text"
          value={text}
          maxLength={MAX_LENGTH}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          placeholder="What needs to be done?"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'new-task-error' : undefined}
          autoComplete="off"
        />
        {text.length > MAX_LENGTH - 30 && (
          <span className={styles.counter} aria-live="polite">
            {MAX_LENGTH - text.length}
          </span>
        )}
      </div>

      {error && (
        <p id="new-task-error" className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.options}>
        <label className={styles.field}>
          <span className="visually-hidden">Category</span>
          <span className={styles.dot} style={{ background: CATEGORIES.find((c) => c.id === category)?.color }} aria-hidden="true" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.priority} role="radiogroup" aria-label="Priority">
          {PRIORITIES.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={priority === p.id}
              className={`${styles.priorityBtn} ${styles[p.id]}`}
              onClick={() => setPriority(p.id)}
            >
              <Icon name="flag" size={13} /> {p.label}
            </button>
          ))}
        </div>

        <label className={styles.field}>
          <Icon name="calendar" size={15} />
          <span className="visually-hidden">Due date</span>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Due date" />
        </label>

        <button type="submit" className={styles.addBtn}>
          <Icon name="plus" size={16} strokeWidth={2.5} /> Add task
        </button>
      </div>
    </form>
  );
}
