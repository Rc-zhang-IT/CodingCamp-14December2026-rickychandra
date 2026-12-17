# Implementation Plan: To-Do List Life Dashboard — Enhancement Pack

## Overview

Add five interactive enhancements to the existing dashboard: Light/Dark mode toggle, custom user name in the greeting, configurable Pomodoro duration, duplicate task prevention, and task sorting. All changes are confined to the existing `index.html`, `css/style.css`, and `js/app.js` files. New preferences are persisted to Local Storage.

## Tasks

- [x] 1. Light / Dark mode toggle
  - [x] 1.1. Add a toggle button `#btn-theme` (e.g. "☀ / ☾") in the top-right corner of the page (outside `#dashboard`, inside `<body>`)
  - [x] 1.2. In `app.js`, write `initTheme()` that reads `localStorage.getItem('dashboard_theme')` and applies class `light` to `<body>` if value is `'light'`; default is dark (no class)
  - [x] 1.3. In `app.js`, write `toggleTheme()` bound to `#btn-theme` click: flip the `light` class on `<body>`, save the new value to `localStorage['dashboard_theme']`, update the button icon
  - [x] 1.4. In `css/style.css`, add a `body.light` ruleset that overrides: body background to `#f1f5f9`, body color to `#0f172a`; widget cards to `#ffffff` background, border `#cbd5e1`; `#clock` and `#timer-display` color to `#4f46e5`; inputs background `#ffffff`, color `#0f172a`, border `#94a3b8`; `.task-item` background `#f8fafc`; `.link-btn` background `#e2e8f0`, color `#0f172a`; section `h2` color `#64748b`
  - [x] 1.5. Style `#btn-theme`: position fixed top-right (`top: 1rem; right: 1rem`), circular, `z-index: 100`, neutral background that adapts in light mode

- [x] 2. Custom name in greeting
  - [x] 2.1. Add a small editable area to the greeting section in `index.html`: a `<span id="user-name">Friend</span>` displayed inside `#greeting-text`, and a pencil icon button `#btn-edit-name` next to it
  - [x] 2.2. In `app.js`, write `initUserName()` that reads `localStorage.getItem('dashboard_name')`; if present sets `#user-name` text; default is `'Friend'`
  - [x] 2.3. In `app.js`, write `editUserName()` bound to `#btn-edit-name` click: prompt the user with `window.prompt('Enter your name:', currentName)`; if the response is non-empty and non-null, update `#user-name`, save to `localStorage['dashboard_name']`
  - [x] 2.4. Update `updateClock()` so `#greeting-text` renders `"{greeting}, {name}!"` using the stored name (e.g. "Good Morning, Alex!") instead of just the greeting string

- [x] 3. Configurable Pomodoro duration
  - [x] 3.1. Add a `<div class="timer-config">` row to the timer section in `index.html` with: `<input type="number" id="timer-minutes" min="1" max="60" value="25">`, a `<label>` "min", and a `<button id="btn-set-timer">Set</button>`
  - [x] 3.2. In `app.js`, write `initTimerDuration()` that reads `localStorage.getItem('dashboard_timer_minutes')`; if valid, set `timerState.defaultSeconds` (new field, replaces the hard-coded 1500) and call `resetTimer()`; also set the input's value
  - [x] 3.3. In `app.js`, write `setTimerDuration()` bound to `#btn-set-timer` click: read the input value, clamp to 1–60, set `timerState.defaultSeconds`, save to `localStorage['dashboard_timer_minutes']`, call `resetTimer()`
  - [x] 3.4. Update `resetTimer()` to use `timerState.defaultSeconds` instead of the hard-coded `1500`

- [x] 4. Prevent duplicate tasks
  - [x] 4.1. In `app.js`, update `addTask(text)`: before pushing the new task, check if `tasks` already contains a task whose `.text` matches the trimmed input (case-insensitive); if so, focus the input and return without adding

- [x] 5. Sort tasks
  - [x] 5.1. Add a `<select id="task-sort">` dropdown to the todo section in `index.html` with options: `value="default"` (Default / original order), `value="alpha"` (A → Z), `value="done"` (Done last)
  - [x] 5.2. In `app.js`, write `getSortedTasks()` that returns a sorted copy of `tasks` based on `document.getElementById('task-sort').value`: `'alpha'` → sort by `.text` case-insensitively; `'done'` → incomplete tasks first; `'default'` → original order
  - [x] 5.3. Update `renderTasks()` to call `getSortedTasks()` instead of iterating `tasks` directly
  - [x] 5.4. Bind `#task-sort` `change` event → `renderTasks()` inside `DOMContentLoaded`; persist the selected sort option to `localStorage['dashboard_sort']` and restore it on load

## Notes

- Light mode uses a `body.light` class strategy — no extra HTML attributes needed; all dark-mode styles remain as the default.
- Custom name uses `window.prompt` for simplicity — no extra HTML input element required (matches the no-framework, minimal-setup constraint).
- `timerState.defaultSeconds` replaces the magic number 1500 everywhere `resetTimer` previously used it. The initial value remains 1500 (25 min) unless overridden by Local Storage.
- Duplicate check is case-insensitive (`text.toLowerCase()`) so "Buy milk" and "buy milk" are treated as the same task.
- Sort operates on a display copy only — the `tasks` array insertion order is never mutated, so switching back to "Default" always restores the original order.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1", "3.1", "5.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "1.4", "1.5", "2.2", "2.3", "2.4", "3.2", "3.3", "3.4", "4.1", "5.2", "5.3", "5.4"] }
  ]
}
```
