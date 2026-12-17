# Design Document

## Overview

The To-Do List Life Dashboard is a single HTML page (`index.html`) with one companion CSS file (`css/style.css`) and one JavaScript file (`js/app.js`). There is no build step and no server. Opening `index.html` in any modern browser is sufficient to run the app.

The page is divided into four visually distinct widget sections arranged in a responsive CSS Grid layout:

1. **Greeting Widget** — top banner with live clock, date, and time-of-day salutation
2. **Focus Timer Widget** — Pomodoro countdown with three control buttons
3. **To-Do List Widget** — full CRUD task manager persisted to Local Storage
4. **Quick Links Widget** — user-defined shortcut buttons persisted to Local Storage

---

## Architecture

### File Structure

```
index.html
css/
  style.css
js/
  app.js
```

### Module Organisation (inside `app.js`)

`app.js` uses a plain JavaScript module pattern — no ES module syntax is required, keeping the file loadable as a classic `<script>` tag. Each feature is an isolated IIFE-style object or set of functions grouped under a clear comment heading.

```
app.js
├── GREETING MODULE
│   ├── updateClock()         — formats and writes time + date every second
│   └── getGreeting(hour)     — returns greeting string from hour integer
├── TIMER MODULE
│   ├── timerState            — { totalSeconds, intervalId, running }
│   ├── renderTimer()         — formats MM:SS and writes to DOM
│   ├── startTimer()
│   ├── stopTimer()
│   └── resetTimer()
├── TODO MODULE
│   ├── tasks[]               — in-memory array of Task objects
│   ├── saveTasks()           — serialises tasks[] to Local Storage
│   ├── loadTasks()           — deserialises and renders on page load
│   ├── addTask(text)
│   ├── deleteTask(id)
│   ├── toggleTask(id)
│   ├── beginEdit(id)
│   ├── confirmEdit(id, text)
│   └── renderTasks()         — full DOM rebuild of task list
└── QUICKLINKS MODULE
    ├── links[]               — in-memory array of QuickLink objects
    ├── saveLinks()           — serialises links[] to Local Storage
    ├── loadLinks()           — deserialises and renders on page load
    ├── addLink(label, url)
    ├── deleteLink(id)
    └── renderLinks()         — full DOM rebuild of link buttons
```

### Initialisation Sequence

```
DOMContentLoaded
  ├── loadTasks()       — reads Local Storage → populates tasks[]  → renderTasks()
  ├── loadLinks()       — reads Local Storage → populates links[]  → renderLinks()
  ├── updateClock()     — first paint of time/date/greeting
  ├── setInterval(updateClock, 1000)
  └── renderTimer()     — paints initial 25:00
```

---

## Components and Interfaces

### Component Summary

| Component | File location | Responsibility |
|-----------|--------------|----------------|
| Greeting Widget | `index.html` + `app.js` (GREETING MODULE) | Renders live clock, date, greeting |
| Focus Timer Widget | `index.html` + `app.js` (TIMER MODULE) | Manages 25-min countdown and controls |
| To-Do List Widget | `index.html` + `app.js` (TODO MODULE) | Full CRUD task manager + Local Storage |
| Quick Links Widget | `index.html` + `app.js` (QUICKLINKS MODULE) | Manages user shortcut buttons + Local Storage |
| Stylesheet | `css/style.css` | All visual styling and responsive layout |

### Public Interface (functions callable from HTML `onclick` or event listeners)

```
Greeting
  updateClock()           → void   — called by setInterval every 1 000 ms

Timer
  startTimer()            → void   — bound to #btn-start click
  stopTimer()             → void   — bound to #btn-stop click
  resetTimer()            → void   — bound to #btn-reset click

To-Do List
  addTask(text: string)   → void   — called on form submit / Enter key
  deleteTask(id: string)  → void   — called by per-item Delete button
  toggleTask(id: string)  → void   — called by per-item checkbox change
  beginEdit(id: string)   → void   — called by per-item Edit button
  confirmEdit(id: string, text: string) → void — called by Save / Enter key

Quick Links
  addLink(label: string, url: string) → void — called on form submit
  deleteLink(id: string)  → void   — called by per-item ✕ button
```

---

## Data Models

### Task

```js
{
  id:   string,    // unique identifier — crypto.randomUUID() or Date.now().toString()
  text: string,    // task description entered by the user
  done: boolean    // true = completed, false = pending
}
```

Stored as `JSON.stringify(Task[])` under Local Storage key `"dashboard_tasks"`.

### QuickLink

```js
{
  id:    string,   // unique identifier — crypto.randomUUID() or Date.now().toString()
  label: string,   // display text shown on the button
  url:   string    // full URL opened in a new tab on click
}
```

Stored as `JSON.stringify(QuickLink[])` under Local Storage key `"dashboard_links"`.

### TimerState (in-memory only, not persisted)

```js
{
  totalSeconds: number,   // remaining seconds; initialised to 1500 (25 × 60)
  intervalId:   number|null, // return value of setInterval, or null when stopped
  running:      boolean   // true while countdown is active
}
```

---

## Component Details

### Greeting Widget

**HTML anchor:** `<section id="greeting">`

`updateClock()` runs on a 1-second `setInterval`. Each tick:
1. Creates a `Date` object.
2. Formats hours, minutes, seconds with `String.padStart(2, '0')` for two-digit display.
3. Writes the time string to `#clock`.
4. Formats the date using `Date.toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' })` and writes to `#date`.
5. Calls `getGreeting(hour)` and writes the result to `#greeting-text`.

**Greeting hour boundaries** (`getGreeting`):

| Hour range | Return value |
|-----------|-------------|
| 5 – 11 | "Good Morning" |
| 12 – 17 | "Good Afternoon" |
| 18 – 20 | "Good Evening" |
| 21 – 23, 0 – 4 | "Good Night" |

*Validates: Requirements 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4*

---

### Focus Timer Widget

**HTML anchor:** `<section id="timer">`

**State object:**
```js
const timerState = {
  totalSeconds: 1500,   // 25 * 60
  intervalId: null,
  running: false
};
```

**`renderTimer()`** — converts `totalSeconds` to MM:SS and writes to `#timer-display`.

**`startTimer()`** — guards on `running === true` (requirement 4.4). Sets `running = true`, starts `setInterval` calling a tick function every 1 000 ms. Each tick decrements `totalSeconds`; when it reaches 0, calls `stopTimer()` then `alert('Focus session complete! Take a break.')` (requirement 3.3).

**`stopTimer()`** — clears the interval, sets `running = false`. Display is not changed.

**`resetTimer()`** — calls `stopTimer()`, sets `totalSeconds = 1500`, calls `renderTimer()`.

Buttons `#btn-start`, `#btn-stop`, `#btn-reset` call these functions directly.

*Validates: Requirements 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4*

---

### To-Do List Widget

**HTML anchor:** `<section id="todo">`

#### Data Model

```js
// Task object
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  text: string,      // task content
  done: boolean      // completion state
}
```

Tasks are stored in `localStorage` under the key `"dashboard_tasks"` as a JSON string.

#### DOM Structure per Task (produced by `renderTasks`)

```html
<li data-id="{id}" class="task-item [done]">
  <input type="checkbox" class="task-check" [checked]>
  <span class="task-text">{text}</span>
  <button class="btn-edit">Edit</button>
  <button class="btn-delete">Delete</button>
</li>
```

When editing, the `<span>` is hidden and replaced with:
```html
<input type="text" class="task-edit-input" value="{text}">
<button class="btn-confirm-edit">Save</button>
```

Confirming the edit via the Save button or the Enter key calls `confirmEdit`. Pressing Escape restores the original text without saving.

#### Validation Rules

- `addTask`: trims input; rejects if `trim() === ''`.
- `confirmEdit`: trims value; rejects (restores original) if `trim() === ''`.

*Validates: Requirements 5.1, 5.2, 5.3, 5.4, 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 9.1, 9.2*

---

### Quick Links Widget

**HTML anchor:** `<section id="quicklinks">`

#### Data Model

```js
// QuickLink object
{
  id: string,     // crypto.randomUUID() or Date.now().toString()
  label: string,  // button display text
  url: string     // target href
}
```

Links are stored under key `"dashboard_links"` as a JSON string.

#### DOM Structure per Link (produced by `renderLinks`)

```html
<div class="link-item">
  <a href="{url}" target="_blank" rel="noopener noreferrer" class="link-btn">{label}</a>
  <button class="btn-delete-link">✕</button>
</div>
```

Using `<a target="_blank">` satisfies requirement 11.1 (opens in new tab). `rel="noopener noreferrer"` is added as a security best practice.

#### Validation Rules

- `addLink`: trims both label and url; rejects if either `trim() === ''`.

*Validates: Requirements 10.1, 10.2, 10.3, 10.4, 11.1, 11.2, 12.1, 12.2, 12.3, 13.1, 13.2*

---

## Visual Design

### Layout (CSS Grid)

```
┌─────────────────────────────────────┐
│          GREETING (full width)      │
├──────────────────┬──────────────────┤
│   FOCUS TIMER    │    TO-DO LIST    │
├──────────────────┴──────────────────┤
│        QUICK LINKS (full width)     │
└─────────────────────────────────────┘
```

On screens narrower than 640 px, all sections stack to a single column.

### Color & Typography

- Background: deep navy (`#0f172a`)
- Widget cards: dark slate (`#1e293b`) with subtle border and box-shadow
- Accent: soft indigo (`#6366f1`) for buttons and interactive elements
- Completed task text: muted grey with `text-decoration: line-through`
- Font: system font stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`)
- Clock: large monospace font (`'Courier New', monospace`) for stability during updates

### Responsive Behaviour

The page uses a CSS Grid with `auto-fit` columns and `minmax(300px, 1fr)`. Widgets reflow naturally without media-query boilerplate.

---

## Data Storage Schema

| Key | Type | Contents |
|-----|------|----------|
| `dashboard_tasks` | JSON string | `Task[]` |
| `dashboard_links` | JSON string | `QuickLink[]` |

Both keys are absent on first load; the respective `load*` functions guard with `JSON.parse(localStorage.getItem(key) ?? '[]')`.

*Validates: Requirements 14.2*

---

## Error Handling

| Scenario | Handling |
|----------|---------|
| `localStorage.getItem` returns `null` | `?? '[]'` default prevents JSON parse error |
| `JSON.parse` throws (corrupted data) | `try/catch` falls back to empty array and re-saves a clean state |
| Empty task input | Input trimmed; function returns early, focus kept on input |
| Empty Quick Link field | Function returns early; input values retained |
| Timer already running on Start | Guard `if (timerState.running) return` |

---

## Testing Strategy

No test framework is required (NFR-1). Manual browser testing covers all acceptance criteria:

- **Greeting:** verify each of the four greeting strings by temporarily overriding `new Date()` hour in DevTools console.
- **Timer:** step through start → stop → resume → reset; let it count to zero to verify the alert.
- **To-Do List:** add, edit (valid and blank), toggle, delete; refresh the page to confirm Local Storage persistence.
- **Quick Links:** add (valid and partial), click to open tab, delete; refresh to confirm persistence.
- **Layout:** resize the browser window below 640 px to confirm single-column reflow.
- **Cross-browser:** open `index.html` directly in Chrome, Firefox, Edge, and Safari.
