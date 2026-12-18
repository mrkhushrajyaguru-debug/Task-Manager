/**
 * taskUtils.js
 * ------------------------------------------------------------
 * Pure helper functions (no React, no DOM). Because they only take
 * input and return output, they are easy to unit-test and reuse.
 */

export const CATEGORIES = [
  { id: 'work', label: 'Work', color: '#6366F1' },
  { id: 'personal', label: 'Personal', color: '#EC4899' },
  { id: 'study', label: 'Study', color: '#0EA5E9' },
  { id: 'health', label: 'Health', color: '#10B981' },
  { id: 'shopping', label: 'Shopping', color: '#F59E0B' },
];

export const PRIORITIES = [
  { id: 'high', label: 'High', weight: 3 },
  { id: 'medium', label: 'Medium', weight: 2 },
  { id: 'low', label: 'Low', weight: 1 },
];

export const STATUS_FILTERS = [
  { id: 'all', label: 'All tasks' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'today', label: 'Due today' },
  { id: 'overdue', label: 'Overdue' },
];

export const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'due', label: 'Due date' },
  { id: 'priority', label: 'Priority' },
  { id: 'alpha', label: 'A → Z' },
];

export const getCategory = (id) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
export const getPriority = (id) => PRIORITIES.find((p) => p.id === id) ?? PRIORITIES[1];

/** Unique id: crypto.randomUUID when available, otherwise timestamp + random. */
export function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Build a new task object with sensible defaults. */
export function createTask({ text, category = 'work', priority = 'medium', dueDate = '' }) {
  return {
    id: createId(),
    text: text.trim(),
    completed: false,
    category,
    priority,
    dueDate, // 'YYYY-MM-DD' or ''
    createdAt: new Date().toISOString(),
    completedAt: null,
  };
}

/** Today's date as 'YYYY-MM-DD' in the user's local time zone. */
export function todayKey(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const isOverdue = (task, today = todayKey()) => Boolean(task.dueDate) && !task.completed && task.dueDate < today;
export const isDueToday = (task, today = todayKey()) => task.dueDate === today;

/**
 * Apply status + category + search filters.
 * Each filter is a simple predicate; a task must pass all of them.
 */
export function filterTasks(tasks, { status = 'all', category = 'all', search = '' } = {}, today = todayKey()) {
  const query = search.trim().toLowerCase();
  return tasks.filter((task) => {
    if (status === 'active' && task.completed) return false;
    if (status === 'completed' && !task.completed) return false;
    if (status === 'today' && !isDueToday(task, today)) return false;
    if (status === 'overdue' && !isOverdue(task, today)) return false;
    if (category !== 'all' && task.category !== category) return false;
    if (query && !task.text.toLowerCase().includes(query)) return false;
    return true;
  });
}

/**
 * Return a NEW sorted array (never mutate state!).
 * Completed tasks always sink to the bottom so active work stays visible.
 */
export function sortTasks(tasks, sortBy = 'newest') {
  const compare = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
    // tasks without a due date go last
    due: (a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'),
    priority: (a, b) => getPriority(b.priority).weight - getPriority(a.priority).weight,
    alpha: (a, b) => a.text.localeCompare(b.text, undefined, { sensitivity: 'base' }),
  }[sortBy] ?? (() => 0);

  return [...tasks].sort((a, b) => Number(a.completed) - Number(b.completed) || compare(a, b));
}

/** Counts used by the sidebar and progress card. */
export function getStats(tasks, today = todayKey()) {
  const completed = tasks.filter((t) => t.completed).length;
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  tasks.forEach((t) => {
    if (!t.completed && byCategory[t.category] !== undefined) byCategory[t.category] += 1;
  });
  return {
    total: tasks.length,
    completed,
    active: tasks.length - completed,
    today: tasks.filter((t) => isDueToday(t, today) && !t.completed).length,
    overdue: tasks.filter((t) => isOverdue(t, today)).length,
    percent: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    byCategory,
  };
}

/** Friendly due-date label: "Today", "Tomorrow", "Yesterday", "Mon, Dec 22". */
export function formatDue(dueDate, today = todayKey()) {
  if (!dueDate) return '';
  const toDate = (key) => new Date(`${key}T00:00:00`);
  const diffDays = Math.round((toDate(dueDate) - toDate(today)) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  return toDate(dueDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Validate data read from Local Storage (it could be old or edited by hand). */
export function sanitizeTasks(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((t) => t && typeof t.text === 'string' && t.text.trim())
    .map((t) => ({
      id: t.id ?? createId(),
      text: t.text,
      completed: Boolean(t.completed),
      category: getCategory(t.category).id,
      priority: getPriority(t.priority).id,
      dueDate: typeof t.dueDate === 'string' ? t.dueDate : '',
      createdAt: t.createdAt ?? new Date().toISOString(),
      completedAt: t.completedAt ?? null,
    }));
}

/** Starter tasks shown on the very first visit so the app isn't empty. */
export function sampleTasks(now = new Date()) {
  const day = (offset) => todayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset));
  const at = (minsAgo) => new Date(now.getTime() - minsAgo * 60000).toISOString();
  return [
    { text: 'Finish React Task Manager project', category: 'study', priority: 'high', dueDate: day(0), createdAt: at(5) },
    { text: 'Review pull request for login page', category: 'work', priority: 'high', dueDate: day(1), createdAt: at(30) },
    { text: 'Prepare slides for Monday stand-up', category: 'work', priority: 'medium', dueDate: day(3), createdAt: at(90) },
    { text: 'Buy groceries for the week', category: 'shopping', priority: 'low', dueDate: day(0), createdAt: at(120) },
    { text: '30-minute evening walk', category: 'health', priority: 'medium', dueDate: '', createdAt: at(200) },
    { text: 'Read chapter 4: React Hooks in depth', category: 'study', priority: 'medium', dueDate: day(-1), createdAt: at(1500) },
    { text: 'Call mom', category: 'personal', priority: 'low', dueDate: '', createdAt: at(2000), completed: true },
    { text: 'Set up Node.js and create-react-app', category: 'study', priority: 'high', dueDate: day(-2), createdAt: at(3000), completed: true },
  ].map((t) => ({
    ...createTask(t),
    createdAt: t.createdAt,
    completed: Boolean(t.completed),
    completedAt: t.completed ? t.createdAt : null,
  }));
}
