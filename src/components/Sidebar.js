import Icon from './Icon';
import ProgressRing from './ProgressRing';
import { CATEGORIES, STATUS_FILTERS } from '../utils/taskUtils';

const STATUS_ICONS = { all: 'layers', active: 'circle', completed: 'checkCircle', today: 'calendar', overdue: 'alert' };

/**
 * Sidebar – navigation for status views and categories + progress summary.
 * It is a "presentational" component: it owns no state, it only displays
 * props and reports clicks back to App through onFilterChange.
 */
export default function Sidebar({ stats, filters, onFilterChange, isOpen, onClose }) {
  const statusCount = { all: stats.total, active: stats.active, completed: stats.completed, today: stats.today, overdue: stats.overdue };

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Task views and categories">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Icon name="check" size={20} strokeWidth={3} />
          </span>
          <div>
            <span className="brand-name">TaskFlow</span>
            <span className="brand-sub">React Task Manager</span>
          </div>
          <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <Icon name="x" />
          </button>
        </div>

        <div className="progress-card">
          <ProgressRing percent={stats.percent} />
          <div>
            <p className="progress-title">Overall progress</p>
            <p className="progress-sub">
              {stats.completed} of {stats.total} tasks done
            </p>
            {stats.overdue > 0 && <p className="progress-warn">{stats.overdue} overdue</p>}
          </div>
        </div>

        <nav aria-label="Status filters">
          <h2 className="side-heading">Views</h2>
          <ul className="nav-list">
            {STATUS_FILTERS.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  className={`nav-btn ${filters.status === f.id ? 'is-active' : ''} ${f.id === 'overdue' && stats.overdue ? 'has-alert' : ''}`}
                  aria-current={filters.status === f.id ? 'page' : undefined}
                  onClick={() => onFilterChange({ status: f.id })}
                >
                  <Icon name={STATUS_ICONS[f.id]} size={17} />
                  <span>{f.label}</span>
                  <span className="nav-count">{statusCount[f.id]}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Categories">
          <h2 className="side-heading">Categories</h2>
          <ul className="nav-list">
            <li>
              <button
                type="button"
                className={`nav-btn ${filters.category === 'all' ? 'is-active' : ''}`}
                aria-current={filters.category === 'all' ? 'page' : undefined}
                onClick={() => onFilterChange({ category: 'all' })}
              >
                <span className="cat-dot cat-all" aria-hidden="true" />
                <span>All categories</span>
              </button>
            </li>
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={`nav-btn ${filters.category === c.id ? 'is-active' : ''}`}
                  aria-current={filters.category === c.id ? 'page' : undefined}
                  onClick={() => onFilterChange({ category: c.id })}
                >
                  <span className="cat-dot" style={{ background: c.color }} aria-hidden="true" />
                  <span>{c.label}</span>
                  <span className="nav-count" title="Active tasks">
                    {stats.byCategory[c.id]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <footer className="side-footer">
          <p>
            Built with <strong>React</strong> · Week 7
          </p>
          <p className="side-hint">
            Tip: double-click a task to edit · press <kbd>N</kbd> for a new task
          </p>
        </footer>
      </aside>
      {isOpen && <div className="scrim" onClick={onClose} aria-hidden="true" />}
    </>
  );
}
