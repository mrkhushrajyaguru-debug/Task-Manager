import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

// Start every test with an empty list (no sample tasks)
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('tasks', '[]');
});


async function addTask(user, text) {
  await user.type(screen.getByLabelText('Task description'), text);
  await user.click(screen.getByRole('button', { name: /add task/i }));
}

test('TC-I1 shows the empty state when there are no tasks', () => {
  render(<App />);
  expect(screen.getByText('No tasks yet')).toBeInTheDocument();
});

test('TC-I2 adds a task (Create) and clears the input', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTask(user, 'Learn useEffect');
  expect(screen.getByText('Learn useEffect')).toBeInTheDocument();
  expect(screen.getByLabelText('Task description')).toHaveValue('');
});

test('TC-I3 shows a validation error for an empty task', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /add task/i }));
  expect(screen.getByRole('alert')).toHaveTextContent('Please type a task first.');
  expect(document.querySelectorAll('.task-list li')).toHaveLength(0);
});

test('TC-I4 toggles a task complete (Update)', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTask(user, 'Read docs');
  const box = screen.getByRole('checkbox', { name: /mark "read docs" as completed/i });
  await user.click(box);
  expect(box).toHaveAttribute('aria-checked', 'true');
});

test('TC-I5 edits a task inline with Enter, cancels with Escape', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTask(user, 'Old name');
  await user.click(screen.getByRole('button', { name: 'Edit "Old name"' }));
  const input = screen.getByDisplayValue('Old name');
  await user.clear(input);
  await user.type(input, 'New name{Enter}');
  expect(screen.getByText('New name')).toBeInTheDocument();
  expect(screen.queryByText('Old name')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Edit "New name"' }));
  await user.type(screen.getByDisplayValue('New name'), ' changed{Escape}');
  expect(screen.getByText('New name')).toBeInTheDocument();
});

test('TC-I6 deletes a task (Delete) and restores it with Undo', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTask(user, 'Temporary');
  await user.click(screen.getByRole('button', { name: 'Delete "Temporary"' }));
  expect(screen.queryByText('Temporary')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(screen.getByText('Temporary')).toBeInTheDocument();
});

test('TC-I7 filters by status and search', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTask(user, 'Alpha');
  await addTask(user, 'Beta');
  await user.click(screen.getByRole('checkbox', { name: /mark "alpha"/i }));

  const views = screen.getByRole('navigation', { name: 'Status filters' });
  await user.click(within(views).getByRole('button', { name: /active/i }));
  expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
  expect(screen.getByText('Beta')).toBeInTheDocument();

  await user.click(within(views).getByRole('button', { name: /all tasks/i }));
  await user.type(screen.getByLabelText('Search tasks'), 'alp');
  expect(screen.getByText('Alpha')).toBeInTheDocument();
  expect(screen.queryByText('Beta')).not.toBeInTheDocument();
});

test('TC-I8 persists tasks in Local Storage across reloads', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await addTask(user, 'Survive reload');
  expect(JSON.parse(localStorage.getItem('tasks'))[0].text).toBe('Survive reload');
  unmount();
  render(<App />);
  expect(screen.getByText('Survive reload')).toBeInTheDocument();
});

test('TC-I9 sorts alphabetically when chosen', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTask(user, 'Zebra');
  await addTask(user, 'apple');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Sort tasks by' }), 'alpha');
  const texts = [...document.querySelectorAll('.task-list li p')].map((p) => p.textContent);
  expect(texts).toEqual(['apple', 'Zebra']);
});

test('TC-I10 clear completed removes only finished tasks', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addTask(user, 'Keep me');
  await addTask(user, 'Done one');
  await user.click(screen.getByRole('checkbox', { name: /mark "done one"/i }));
  await user.click(screen.getByRole('button', { name: /clear completed/i }));
  expect(screen.queryByText('Done one')).not.toBeInTheDocument();
  expect(screen.getByText('Keep me')).toBeInTheDocument();
});
