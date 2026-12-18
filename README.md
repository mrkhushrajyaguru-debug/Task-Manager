# TaskFlow - React Task Manager

Week 7 project: Introduction to React.js

TaskFlow is a task manager built with React using Create React App. Tasks can be added, edited, completed, deleted, filtered and sorted. Each task can have a category, a priority and a due date. Everything is saved in the browser's Local Storage, so the list is still there after the page is reloaded.

The goal of the project was to learn the basics of React: components, JSX, props, state, effects and custom hooks.

## What the app does

- Add, edit, complete and delete tasks.
- Give each task a category, a priority and a due date.
- Filter tasks by status (all, active, completed) and by category.
- Search tasks by text.
- Sort tasks by date added, due date, priority or name.
- Edit a task directly in the list.
- Undo a delete.
- Clear all completed tasks at once.
- Save all tasks and settings in Local Storage.
- Keep the list in sync when the app is open in two browser tabs.
- Switch between a light theme and a dark theme.
- Use keyboard shortcuts, for example N to start a new task.
- Works on desktop and mobile, with a menu drawer on small screens.

## Topics covered

| Topic | How it is used in the project |
| --- | --- |
| Components and JSX | The interface is split into small components such as `TaskInput`, `TaskList`, `TaskItem`, `Sidebar` and `Toolbar`. |
| Props | Data and event handlers are passed from `App` down to the child components. |
| State with `useState` | The task list, filters, search text and theme are all kept in state. |
| Lifting state up | The task list lives in `App`, so every component works from the same data. |
| Immutable updates | Tasks are never changed in place. Each change creates a new array or object. |
| Effects with `useEffect` | Used to save to Local Storage, apply the theme and update the page title. |
| Custom hooks | A `useLocalStorage` hook reads and writes state to Local Storage in one place. |
| Styling | CSS Modules keep the styles of each component separate. |

## Project structure

```
task-manager/
├── public/
├── src/
│   ├── App.js
│   ├── components/
│   ├── hooks/
│   ├── utils/
│   └── __tests__/
├── screenshots/
├── package.json
└── README.md
```

| Folder or file | Purpose |
| --- | --- |
| `src/App.js` | Main component. Holds the task list and the functions to add, update and delete tasks. |
| `src/components/` | The building blocks of the interface: task input, task list, task item, sidebar, toolbar and so on. |
| `src/hooks/` | Custom hooks, including `useLocalStorage`. |
| `src/utils/` | Helper functions for filtering, sorting and checking the saved data. |
| `src/__tests__/` | Automated tests. |

## How the data flows

1. The user types a task in `TaskInput` and presses Enter.
2. `TaskInput` calls a function passed down from `App`.
3. `App` adds the new task to its state.
4. The `useLocalStorage` hook saves the new list to Local Storage.
5. `TaskList` receives the updated list, applies the current filter, search and sort, and shows the result.
6. Each `TaskItem` shows one task and sends edit, complete or delete actions back up to `App`.

## Input rules

| Case | What happens |
| --- | --- |
| Empty task | Not added |
| Task text | Up to 140 characters, with a counter near the limit |
| Editing a task to empty text | The change is ignored and the old text is kept |
| Broken data in Local Storage | Invalid entries are removed and defaults are used |

## Accessibility and responsive design

- Every action can be done with the keyboard.
- Buttons and inputs have clear labels for screen readers.
- Colours have enough contrast in both themes.
- On small screens the sidebar turns into a menu drawer.

## Tests

There are 26 automated tests written with Jest and React Testing Library. They cover adding, editing, completing and deleting tasks, filters, search, sorting, undo, clearing completed tasks and saving to Local Storage.

## Screenshots

The `screenshots/` folder has images of the main screens, including both themes, adding and editing a task, filters and the mobile layout.

## Possible improvements

- Drag and drop to reorder tasks
- Reminders for due dates
- Sync tasks to a backend so they work across devices
- Subtasks inside a task
