import { createTask, filterTasks, sortTasks, getStats, formatDue, sanitizeTasks, isOverdue } from '../utils/taskUtils';

const TODAY = '2026-12-17';
const make = (over) => ({ ...createTask({ text: 'Task' }), ...over });

const tasks = [
  make({ id: '1', text: 'Write report', category: 'work', priority: 'high', dueDate: '2026-12-16', createdAt: '2026-12-01T10:00:00Z' }),
  make({ id: '2', text: 'buy milk', category: 'shopping', priority: 'low', dueDate: TODAY, createdAt: '2026-12-03T10:00:00Z' }),
  make({ id: '3', text: 'Gym session', category: 'health', priority: 'medium', dueDate: '', createdAt: '2026-12-02T10:00:00Z', completed: true }),
  make({ id: '4', text: 'Algebra homework', category: 'study', priority: 'medium', dueDate: '2026-12-20', createdAt: '2026-12-04T10:00:00Z' }),
];

describe('createTask', () => {
  test('TC-U1 trims text and applies defaults', () => {
    const t = createTask({ text: '  Learn hooks  ' });
    expect(t).toMatchObject({ text: 'Learn hooks', completed: false, category: 'work', priority: 'medium', dueDate: '' });
    expect(typeof t.id).toBe('string');
  });
});

describe('filterTasks', () => {
  test('TC-U2 status: active / completed', () => {
    expect(filterTasks(tasks, { status: 'active' }, TODAY).map((t) => t.id)).toEqual(['1', '2', '4']);
    expect(filterTasks(tasks, { status: 'completed' }, TODAY).map((t) => t.id)).toEqual(['3']);
  });
  test('TC-U3 status: today / overdue', () => {
    expect(filterTasks(tasks, { status: 'today' }, TODAY).map((t) => t.id)).toEqual(['2']);
    expect(filterTasks(tasks, { status: 'overdue' }, TODAY).map((t) => t.id)).toEqual(['1']);
  });
  test('TC-U4 category + case-insensitive search combine', () => {
    expect(filterTasks(tasks, { category: 'shopping' }, TODAY)).toHaveLength(1);
    expect(filterTasks(tasks, { search: 'MILK' }, TODAY).map((t) => t.id)).toEqual(['2']);
    expect(filterTasks(tasks, { category: 'work', search: 'milk' }, TODAY)).toHaveLength(0);
  });
});

describe('sortTasks', () => {
  test('TC-U5 does not mutate the original array', () => {
    const copy = [...tasks];
    sortTasks(tasks, 'alpha');
    expect(tasks).toEqual(copy);
  });
  test('TC-U6 priority sort, completed always last', () => {
    expect(sortTasks(tasks, 'priority').map((t) => t.id)).toEqual(['1', '4', '2', '3']);
  });
  test('TC-U7 due-date sort puts tasks without a date last', () => {
    expect(sortTasks(tasks, 'due').map((t) => t.id)).toEqual(['1', '2', '4', '3']);
  });
  test('TC-U8 alphabetical sort ignores case', () => {
    expect(sortTasks(tasks, 'alpha').map((t) => t.text)).toEqual(['Algebra homework', 'buy milk', 'Write report', 'Gym session']);
  });
});

describe('getStats / helpers', () => {
  test('TC-U9 counts and percentage', () => {
    const s = getStats(tasks, TODAY);
    expect(s).toMatchObject({ total: 4, completed: 1, active: 3, today: 1, overdue: 1, percent: 25 });
    expect(s.byCategory.work).toBe(1);
    expect(s.byCategory.health).toBe(0); // completed tasks are not counted
  });
  test('TC-U10 completed tasks are never overdue', () => {
    expect(isOverdue({ ...tasks[0], completed: true }, TODAY)).toBe(false);
  });
  test('TC-U11 friendly due-date labels', () => {
    expect(formatDue(TODAY, TODAY)).toBe('Today');
    expect(formatDue('2026-12-18', TODAY)).toBe('Tomorrow');
    expect(formatDue('2026-12-16', TODAY)).toBe('Yesterday');
    expect(formatDue('', TODAY)).toBe('');
  });
  test('TC-U12 sanitizeTasks repairs bad stored data', () => {
    expect(sanitizeTasks('oops')).toEqual([]);
    const fixed = sanitizeTasks([{ text: 'Old task', category: 'unknown' }, { text: '' }, null]);
    expect(fixed).toHaveLength(1);
    expect(fixed[0]).toMatchObject({ category: 'work', priority: 'medium', completed: false });
  });
});
