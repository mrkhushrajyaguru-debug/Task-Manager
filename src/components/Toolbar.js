import Icon from './Icon';
import { SORT_OPTIONS } from '../utils/taskUtils';

/**
 * Toolbar – page title, search box, sort menu and theme switch.
 * Search and sort are CONTROLLED inputs: their values live in App state.
 */
export default function Toolbar({ title, subtitle, search, onSearch, sortBy, onSort, theme, onToggleTheme, onOpenMenu }) {
  return (
    <header className="toolbar">
      <div className="toolbar-title">
        <button type="button" className="icon-btn menu-btn" onClick={onOpenMenu} aria-label="Open menu">
          <Icon name="menu" />
        </button>
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="toolbar-actions">
        <div className="search-box">
          <Icon name="search" size={17} />
          <label htmlFor="search" className="visually-hidden">
            Search tasks
          </label>
          <input id="search" type="search" placeholder="Search tasks…" value={search} onChange={(e) => onSearch(e.target.value)} />
          {search && (
            <button type="button" className="search-clear" onClick={() => onSearch('')} aria-label="Clear search">
              <Icon name="x" size={14} />
            </button>
          )}
        </div>

        <label className="sort-box">
          <Icon name="sort" size={16} />
          <span className="visually-hidden">Sort tasks by</span>
          <select value={sortBy} onChange={(e) => onSort(e.target.value)} aria-label="Sort tasks by">
            {SORT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title="Toggle theme"
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </div>
    </header>
  );
}
