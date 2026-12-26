import { useState, useRef, useEffect, memo } from 'react';
import Icon from './Icon';
import { CATEGORIES, PRIORITIES, getCategory, getPriority, formatDue, isOverdue, todayKey } from '../utils/taskUtils';
import styles from './TaskItem.module.css';

/**
 * TaskItem – one row in the list. Has two modes:
 *   • view mode  – checkbox, text, category / priority / due-date chips, actions
 *   • edit mode  – inline form (Enter = save, Esc = cancel)
 *
 * Props (all data comes DOWN as props, all changes go UP via callbacks):
 *   task, onToggle(id), onDelete(id), onUpdate(id, changes)
 *
 * Wrapped in React.memo so that editing one task doesn't re-render every row.
 */
function TaskItem({ task, onToggle, onDelete, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task);
  const editRef = useRef(null);

  // Focus the text box as soon as edit mode opens
  useEffect(() => {
    if (isEditing) {
      editRef.current?.focus();
      editRef.current?.select();
    }
  }, [isEditing]);

  const startEdit = () => {
    setDraft(task); // start from the latest saved values
    setIsEditing(true);
  };

  const cancelEdit = () => setIsEditing(false);

  const saveEdit = (e) => {
    e?.preventDefault();
    const text = draft.text.trim();
    if (!text) return cancelEdit(); // empty edit = no change
    onUpdate(task.id, { text, category: draft.category, priority: draft.priority, dueDate: draft.dueDate });
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') cancelEdit();
  };

  const category = getCategory(task.category);
  const priority = getPriority(task.priority);
  const overdue = isOverdue(task, todayKey());
  const dueLabel = formatDue(task.dueDate);

  /* ---------- edit mode ---------- */
  if (isEditing) {
    return (
      <li className={`${styles.item} ${styles.editing}`}>
        <form className={styles.editForm} onSubmit={saveEdit} onKeyDown={handleKeyDown} aria-label={`Edit task ${task.text}`}>
          <label htmlFor={`edit-${task.id}`} className="visually-hidden">
            Task description
          </label>
          <input
            id={`edit-${task.id}`}
            ref={editRef}
            className={styles.editInput}
            value={draft.text}
            maxLength={140}
            onChange={(e) => setDraft({ ...draft, text: e.target.value })}
          />
          <div className={styles.editRow}>
            <select aria-label="Category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <select aria-label="Priority" value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value })}>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} priority
                </option>
              ))}
            </select>
            <input aria-label="Due date" type="date" value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} />
            <div className={styles.editActions}>
              <button type="button" className={styles.ghostBtn} onClick={cancelEdit}>
                Cancel
              </button>
              <button type="submit" className={styles.saveBtn}>
                Save
              </button>
            </div>
          </div>
        </form>
      </li>
    );
  }

  /* ---------- view mode ---------- */
  return (
    <li className={`${styles.item} ${task.completed ? styles.completed : ''}`} style={{ '--cat': category.color }}>
      <button
        type="button"
        className={styles.check}
        role="checkbox"
        aria-checked={task.completed}
        aria-label={`Mark "${task.text}" as ${task.completed ? 'not completed' : 'completed'}`}
        onClick={() => onToggle(task.id)}
      >
        <Icon name="check" size={14} strokeWidth={3} />
      </button>

      <div className={styles.body} onDoubleClick={startEdit}>
        <p className={styles.text}>{task.text}</p>
        <div className={styles.meta}>
          <span className={styles.chip}>
            <span className={styles.dot} aria-hidden="true" />
            {category.label}
          </span>
          <span className={`${styles.chip} ${styles[`p_${priority.id}`]}`}>
            <Icon name="flag" size={12} />
            {priority.label}
          </span>
          {dueLabel && (
            <span className={`${styles.chip} ${overdue ? styles.overdue : ''} ${dueLabel === 'Today' && !task.completed ? styles.today : ''}`}>
              <Icon name={overdue ? 'alert' : 'calendar'} size={12} />
              {overdue ? `Overdue · ${dueLabel}` : dueLabel}
            </span>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.iconBtn} onClick={startEdit} aria-label={`Edit "${task.text}"`} title="Edit (or double-click)">
          <Icon name="edit" size={16} />
        </button>
        <button type="button" className={`${styles.iconBtn} ${styles.danger}`} onClick={() => onDelete(task.id)} aria-label={`Delete "${task.text}"`} title="Delete">
          <Icon name="trash" size={16} />
        </button>
      </div>
    </li>
  );
}

export default memo(TaskItem);
