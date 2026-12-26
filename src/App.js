import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import './App.css';

import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import Toast from './components/Toast';
import useLocalStorage from './hooks/useLocalStorage';
import {
  createTask,
  filterTasks,
  sortTasks,
  getStats,
  sanitizeTasks,
  sampleTasks,
  getCategory,
  STATUS_FILTERS,
} from './utils/taskUtils';

const DEFAULT_FILTERS = { status: 'all', category: 'all', search: '' };

/**
 * App – the root component and the "single source of truth".
 *
 * State that more than one component needs (the task list, filters,
 * sort order, theme) lives HERE and flows down as props. Child
 * components change it by calling the callback functions we pass them.
 */
function App() {
  /* ---------------- state ---------------- */
  // Persisted in Local Storage via our custom hook (useState + useEffect)
  const [tasks, setTasks] = useLocalStorage('tasks', sampleTasks, sanitizeTasks);
  const [theme, setTheme] = useLocalStorage('taskflow:theme', 'dark');
  const [sortBy, setSortBy] = useLocalStorage('taskflow:sort', 'newest');

  // Session-only UI state
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [toast, setToast] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  /* ---------------- effects ---------------- */
  // Apply theme to <html> so CSS variables switch
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0F1117' : '#F4F5FA');
  }, [theme]);

  // Show the number of open tasks in the browser tab
  const activeCount = tasks.filter((t) => !t.completed).length;
  useEffect(() => {
    document.title = activeCount ? `(${activeCount}) TaskFlow` : 'TaskFlow · React Task Manager';
  }, [activeCount]);

  // Keyboard shortcut: "N" focuses the new-task box
  useEffect(() => {
    const onKey = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (!typing && (e.key === 'n' || e.key === 'N') && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        document.getElementById('new-task')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ---------------- CRUD handlers ----------------
   * We always use the FUNCTIONAL form setTasks(prev => ...) so the update
   * is based on the latest state, and we never mutate the old array –
   * we create a new one with spread / map / filter.
   * useCallback keeps the function identity stable so memoised
   * TaskItem rows don't re-render unnecessarily.
   */
  const addTask = useCallback(
    (data) => {
      setTasks((prev) => [createTask(data), ...prev]);
    },
    [setTasks]
  );

  const toggleComplete = useCallback(
    (id) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, completed: !t.completed, completedAt: t.completed ? null : new Date().toISOString() } : t
        )
      );
    },
    [setTasks]
  );

  const updateTask = useCallback(
    (id, changes) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));
    },
    [setTasks]
  );

  // A ref always holds the latest tasks, so the delete handlers can read them
  // without being re-created on every change (keeps React.memo effective).
  const tasksRef = useRef(tasks);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const deleteTask = useCallback(
    (id) => {
      const index = tasksRef.current.findIndex((t) => t.id === id);
      if (index === -1) return;
      const removed = tasksRef.current[index];
      setTasks((prev) => prev.filter((t) => t.id !== id));
      // Offer "Undo": put the task back at its old position
      setToast({
        message: `Deleted “${removed.text.length > 32 ? `${removed.text.slice(0, 32)}…` : removed.text}”`,
        actionLabel: 'Undo',
        onAction: () =>
          setTasks((current) => {
            const copy = [...current];
            copy.splice(Math.min(index, copy.length), 0, removed);
            return copy;
          }),
      });
    },
    [setTasks]
  );

  const clearCompleted = useCallback(() => {
    const removed = tasksRef.current.filter((t) => t.completed);
    if (!removed.length) return;
    setTasks((prev) => prev.filter((t) => !t.completed));
    setToast({
      message: `Cleared ${removed.length} completed task${removed.length === 1 ? '' : 's'}`,
      actionLabel: 'Undo',
      onAction: () => setTasks((current) => [...current, ...removed]),
    });
  }, [setTasks]);

  const closeToast = useCallback(() => setToast(null), []);

  const changeFilter = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setMenuOpen(false);
  };

  /* ---------------- derived data ----------------
   * Filtered/sorted lists and stats are CALCULATED from state, not stored
   * in state. useMemo re-calculates only when the inputs change.
   */
  const visibleTasks = useMemo(() => sortTasks(filterTasks(tasks, filters), sortBy), [tasks, filters, sortBy]);
  const stats = useMemo(() => getStats(tasks), [tasks]);

  const hasFilters = filters.status !== 'all' || filters.category !== 'all' || filters.search.trim() !== '';
  const statusLabel = STATUS_FILTERS.find((f) => f.id === filters.status)?.label ?? 'All tasks';
  const title = filters.category === 'all' ? statusLabel : `${getCategory(filters.category).label} · ${statusLabel}`;
  const subtitle = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  /* ---------------- render ---------------- */
  return (
    <div className="app">
      <a href="#new-task" className="skip-link">
        Skip to new task
      </a>

      <Sidebar stats={stats} filters={filters} onFilterChange={changeFilter} isOpen={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className="main">
        <Toolbar
          title={title}
          subtitle={subtitle}
          search={filters.search}
          onSearch={(search) => setFilters((prev) => ({ ...prev, search }))}
          sortBy={sortBy}
          onSort={setSortBy}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onOpenMenu={() => setMenuOpen(true)}
        />

        <section className="stat-row" aria-label="Task summary">
          <StatCard label="Total" value={stats.total} tone="indigo" />
          <StatCard label="Active" value={stats.active} tone="sky" />
          <StatCard label="Completed" value={stats.completed} tone="green" />
          <StatCard label="Overdue" value={stats.overdue} tone="rose" />
        </section>

        <TaskInput onAdd={addTask} defaultCategory={filters.category === 'all' ? 'work' : filters.category} />

        <TaskList
          tasks={visibleTasks}
          totalCount={tasks.length}
          completedCount={stats.completed}
          onToggle={toggleComplete}
          onDelete={deleteTask}
          onUpdate={updateTask}
          onClearCompleted={clearCompleted}
          hasFilters={hasFilters}
          onResetFilters={() => setFilters(DEFAULT_FILTERS)}
        />
      </main>

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}

/** Small presentational component defined in the same file. */
function StatCard({ label, value, tone }) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

export default App;
