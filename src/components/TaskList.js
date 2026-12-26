import TaskItem from './TaskItem';
import EmptyState from './EmptyState';
import Icon from './Icon';

/**
 * TaskList – renders the visible tasks using .map().
 * Each item needs a stable, unique `key` (the task id) so React can
 * tell which rows were added, removed or re-ordered.
 *
 * Props:
 *   tasks          already filtered + sorted array
 *   totalCount     number of tasks before filtering (for the empty state)
 *   completedCount number of completed tasks (for "Clear completed")
 *   onToggle, onDelete, onUpdate, onClearCompleted   callbacks
 *   hasFilters     true when search / filters are active
 *   onResetFilters clears filters from the empty state
 */
export default function TaskList({
  tasks,
  totalCount,
  completedCount,
  onToggle,
  onDelete,
  onUpdate,
  onClearCompleted,
  hasFilters,
  onResetFilters,
}) {
  return (
    <section className="task-section" aria-labelledby="task-list-title">
      <div className="task-section-head">
        <h2 id="task-list-title">
          Tasks <span className="count-pill">{tasks.length}</span>
        </h2>
        {completedCount > 0 && (
          <button type="button" className="link-btn" onClick={onClearCompleted}>
            <Icon name="broom" size={15} /> Clear completed ({completedCount})
          </button>
        )}
      </div>

      {tasks.length === 0 ? (
        <EmptyState hasTasks={totalCount > 0} hasFilters={hasFilters} onResetFilters={onResetFilters} />
      ) : (
        <ul className="task-list" aria-live="polite">
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} onUpdate={onUpdate} />
          ))}
        </ul>
      )}
    </section>
  );
}
