/* app.js */

// === GREETING MODULE ===

/**
 * Returns a time-of-day greeting based on the given hour (0–23).
 * @param {number} hour
 * @returns {string}
 */
function getGreeting(hour) {
  if (hour >= 5 && hour <= 11) return 'Good Morning';
  if (hour >= 12 && hour <= 17) return 'Good Afternoon';
  if (hour >= 18 && hour <= 20) return 'Good Evening';
  return 'Good Night'; // covers 21–23 and 0–4
}

/**
 * Updates the clock, date, and greeting elements in the DOM.
 */
function updateClock() {
  const date = new Date();

  // Format time as HH:MM:SS
  const hours   = date.getHours()  .toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds}`;

  // Format date as "Wednesday, 14 December 2026" (en-GB locale)
  const formattedDate = date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  document.getElementById('date').textContent = formattedDate;

  // Set greeting prefix based on current hour, without overwriting child elements
  let prefixSpan = document.getElementById('greeting-prefix');
  if (!prefixSpan) {
    prefixSpan = document.createElement('span');
    prefixSpan.id = 'greeting-prefix';
    const greetEl = document.getElementById('greeting-text');
    greetEl.insertBefore(prefixSpan, greetEl.firstChild);
  }
  prefixSpan.textContent = getGreeting(date.getHours()) + ', ';
}

// === USER NAME MODULE ===

/**
 * Reads a saved name from localStorage and applies it to #user-name.
 * Falls back to the default "Friend" text already in the HTML if nothing is saved.
 */
function initUserName() {
  const saved = localStorage.getItem('dashboard_name');
  if (saved !== null && saved !== '') {
    document.getElementById('user-name').textContent = saved;
  }
}

/**
 * Prompts the user for a new name and persists it to localStorage.
 */
function editUserName() {
  const currentName = document.getElementById('user-name').textContent;
  const response = window.prompt('Enter your name:', currentName);
  if (response !== null && response.trim() !== '') {
    document.getElementById('user-name').textContent = response.trim();
    localStorage.setItem('dashboard_name', response.trim());
  }
}

// === THEME MODULE ===

/**
 * Reads the saved theme from localStorage and applies it to the document.
 */
function initTheme() {
  const saved = localStorage.getItem('dashboard_theme');
  const btn = document.getElementById('btn-theme');
  if (saved === 'light') {
    document.body.classList.add('light');
    btn.textContent = '☀';
  } else {
    document.body.classList.remove('light');
    btn.textContent = '☾';
  }
}

/**
 * Toggles between light and dark themes, persisting the choice to localStorage.
 */
function toggleTheme() {
  const btn = document.getElementById('btn-theme');
  document.body.classList.toggle('light');
  if (document.body.classList.contains('light')) {
    localStorage.setItem('dashboard_theme', 'light');
    btn.textContent = '☀';
  } else {
    localStorage.setItem('dashboard_theme', 'dark');
    btn.textContent = '☾';
  }
}

// === TIMER MODULE ===

const timerState = { totalSeconds: 1500, defaultSeconds: 1500, intervalId: null, running: false };

/**
 * Converts timerState.totalSeconds into MM:SS and writes it to #timer-display.
 */
function renderTimer() {
  const minutes = Math.floor(timerState.totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (timerState.totalSeconds % 60).toString().padStart(2, '0');
  document.getElementById('timer-display').textContent = `${minutes}:${seconds}`;
}

/**
 * Starts the countdown. No-op if the timer is already running.
 */
function startTimer() {
  if (timerState.running) return;
  timerState.running = true;
  timerState.intervalId = setInterval(() => {
    timerState.totalSeconds--;
    renderTimer();
    if (timerState.totalSeconds <= 0) {
      stopTimer();
      alert('Focus session complete! Take a break.');
    }
  }, 1000);
}

/**
 * Stops the countdown without changing the display.
 */
function stopTimer() {
  clearInterval(timerState.intervalId);
  timerState.intervalId = null;
  timerState.running = false;
}

/**
 * Stops the countdown, resets to 25:00, and refreshes the display.
 */
function resetTimer() {
  stopTimer();
  timerState.totalSeconds = timerState.defaultSeconds;
  renderTimer();
}

function initTimerDuration() {
  const stored = parseInt(localStorage.getItem('dashboard_timer_minutes'), 10);
  if (!isNaN(stored) && stored >= 1 && stored <= 60) {
    timerState.defaultSeconds = stored * 60;
    const input = document.getElementById('timer-minutes');
    if (input) input.value = stored;
    resetTimer();
  }
}

function setTimerDuration() {
  const input = document.getElementById('timer-minutes');
  let minutes = parseInt(input.value, 10);
  if (isNaN(minutes)) minutes = 25;
  minutes = Math.max(1, Math.min(60, minutes));
  input.value = minutes;
  timerState.defaultSeconds = minutes * 60;
  localStorage.setItem('dashboard_timer_minutes', minutes);
  resetTimer();
}

document.addEventListener('DOMContentLoaded', function () {
  initTheme();
  document.getElementById('btn-theme').addEventListener('click', toggleTheme);

  initUserName();
  document.getElementById('btn-edit-name').addEventListener('click', editUserName);

  updateClock();
  setInterval(updateClock, 1000);

  document.getElementById('btn-start').addEventListener('click', startTimer);
  document.getElementById('btn-stop').addEventListener('click', stopTimer);
  document.getElementById('btn-reset').addEventListener('click', resetTimer);
  renderTimer();
  initTimerDuration();
  document.getElementById('btn-set-timer').addEventListener('click', setTimerDuration);

  // --- TODO MODULE bindings ---
  const taskInput = document.getElementById('task-input');

  document.getElementById('btn-add-task').addEventListener('click', function () {
    addTask(taskInput.value);
    taskInput.value = '';
  });

  taskInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      addTask(taskInput.value);
      taskInput.value = '';
    }
  });

  loadTasks();

  // Restore saved sort preference
  const savedSort = localStorage.getItem('dashboard_sort');
  const sortEl = document.getElementById('task-sort');
  if (savedSort && sortEl) sortEl.value = savedSort;

  // Persist sort preference on change and re-render
  sortEl.addEventListener('change', function() {
    localStorage.setItem('dashboard_sort', sortEl.value);
    renderTasks();
  });

  // --- QUICKLINKS MODULE bindings ---
  document.getElementById('btn-add-link').addEventListener('click', function () {
    const labelInput = document.getElementById('link-label-input');
    const urlInput   = document.getElementById('link-url-input');
    const label = labelInput.value;
    const url   = urlInput.value;

    // Only clear inputs when both values are non-empty (i.e. the link will be added)
    if (label.trim() && url.trim()) {
      addLink(label, url);
      labelInput.value = '';
      urlInput.value   = '';
    } else {
      addLink(label, url); // will return early internally; no clear needed
    }
  });

  loadLinks();
});

// === TODO MODULE ===

/** 5.1 — in-memory task list and persistence helper */
let tasks = [];

function saveTasks() {
  localStorage.setItem('dashboard_tasks', JSON.stringify(tasks));
}

/** 5.2 — load from localStorage, fall back to [] on any error */
function loadTasks() {
  const raw = localStorage.getItem('dashboard_tasks');
  try {
    tasks = raw !== null ? JSON.parse(raw) : [];
  } catch (_) {
    tasks = [];
  }
  renderTasks();
}

function getSortedTasks() {
  const sortEl = document.getElementById('task-sort');
  const mode = sortEl ? sortEl.value : 'default';
  const copy = tasks.slice();
  if (mode === 'alpha') {
    copy.sort(function(a, b) {
      return a.text.toLowerCase().localeCompare(b.text.toLowerCase());
    });
  } else if (mode === 'done') {
    copy.sort(function(a, b) {
      return (a.done === b.done) ? 0 : a.done ? 1 : -1;
    });
  }
  return copy; // 'default' returns insertion order
}

/** 5.3 — rebuild the task list in the DOM */
function renderTasks() {
  const list = document.getElementById('task-list');
  list.innerHTML = '';

  const displayTasks = getSortedTasks();
  displayTasks.forEach(function (task) {
    const li = document.createElement('li');
    li.setAttribute('data-id', task.id);
    li.className = 'task-item' + (task.done ? ' done' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', function () { toggleTask(task.id); });

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text;

    const btnEdit = document.createElement('button');
    btnEdit.className = 'btn-edit';
    btnEdit.textContent = 'Edit';
    btnEdit.addEventListener('click', function () { beginEdit(task.id); });

    const btnDelete = document.createElement('button');
    btnDelete.className = 'btn-delete';
    btnDelete.textContent = 'Delete';
    btnDelete.addEventListener('click', function () { deleteTask(task.id); });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(btnEdit);
    li.appendChild(btnDelete);
    list.appendChild(li);
  });
}

/** 5.4 — add a new task */
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    const taskInput = document.getElementById('task-input');
    if (taskInput) taskInput.focus();
    return;
  }

  const duplicate = tasks.some(function(t) {
    return t.text.toLowerCase() === trimmed.toLowerCase();
  });
  if (duplicate) {
    const taskInput = document.getElementById('task-input');
    if (taskInput) taskInput.focus();
    return;
  }

  const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : Date.now().toString() + Math.random();

  tasks.push({ id: id, text: trimmed, done: false });
  saveTasks();
  renderTasks();
}

/** 5.5 — remove a task by id */
function deleteTask(id) {
  tasks = tasks.filter(function (t) { return t.id !== id; });
  saveTasks();
  renderTasks();
}

/** 5.6 — flip the done state of a task */
function toggleTask(id) {
  const task = tasks.find(function (t) { return t.id === id; });
  if (task) {
    task.done = !task.done;
    saveTasks();
    renderTasks();
  }
}

/** 6.1 — enter inline-edit mode for a task */
function beginEdit(id) {
  const task = tasks.find(function (t) { return t.id === id; });
  if (!task) return;

  const li = document.querySelector('[data-id="' + id + '"]');
  if (!li) return;

  const span    = li.querySelector('.task-text');
  const btnEdit = li.querySelector('.btn-edit');

  // Hide the read-only elements
  span.style.display    = 'none';
  btnEdit.style.display = 'none';

  // Build the edit input
  const input = document.createElement('input');
  input.type      = 'text';
  input.className = 'task-edit-input';
  input.value     = task.text;

  // Build the Save button
  const btnSave = document.createElement('button');
  btnSave.className   = 'btn-confirm-edit';
  btnSave.textContent = 'Save';

  // Restore without saving (Escape)
  function cancelEdit() {
    span.style.display    = '';
    btnEdit.style.display = '';
    input.remove();
    btnSave.remove();
  }

  // Confirm and save
  btnSave.addEventListener('click', function () {
    confirmEdit(id, input.value);
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter')  confirmEdit(id, input.value);
    if (e.key === 'Escape') cancelEdit();
  });

  // Insert after the hidden btnEdit so the row order is consistent
  btnEdit.insertAdjacentElement('afterend', btnSave);
  btnEdit.insertAdjacentElement('afterend', input);

  input.focus();
}

/** 6.2 — commit or discard an inline edit */
function confirmEdit(id, text) {
  const trimmed = text.trim();

  if (trimmed) {
    // Non-empty: update and re-render
    const task = tasks.find(function (t) { return t.id === id; });
    if (task) {
      task.text = trimmed;
      saveTasks();
      renderTasks();
    }
  } else {
    // Empty: restore original display without saving
    const li = document.querySelector('[data-id="' + id + '"]');
    if (li) {
      const span    = li.querySelector('.task-text');
      const btnEdit = li.querySelector('.btn-edit');
      const input   = li.querySelector('.task-edit-input');
      const btnSave = li.querySelector('.btn-confirm-edit');

      if (span)    span.style.display    = '';
      if (btnEdit) btnEdit.style.display = '';
      if (input)   input.remove();
      if (btnSave) btnSave.remove();
    }
  }
}

// === QUICKLINKS MODULE ===

/** 7.1 — in-memory link list and persistence helper */
let links = [];

function saveLinks() {
  localStorage.setItem('dashboard_links', JSON.stringify(links));
}

/** 7.2 — load from localStorage, fall back to [] on any error */
function loadLinks() {
  const raw = localStorage.getItem('dashboard_links');
  try {
    links = raw !== null ? JSON.parse(raw) : [];
  } catch (_) {
    links = [];
  }
  renderLinks();
}

/** 7.3 — rebuild the links list in the DOM */
function renderLinks() {
  const container = document.getElementById('links-container');
  container.innerHTML = '';

  links.forEach(function (link) {
    const div = document.createElement('div');
    div.className = 'link-item';

    const a = document.createElement('a');
    a.href      = link.url;
    a.target    = '_blank';
    a.rel       = 'noopener noreferrer';
    a.className = 'link-btn';
    a.textContent = link.label;

    const btnDelete = document.createElement('button');
    btnDelete.className   = 'btn-delete-link';
    btnDelete.textContent = '✕';
    btnDelete.addEventListener('click', function () { deleteLink(link.id); });

    div.appendChild(a);
    div.appendChild(btnDelete);
    container.appendChild(div);
  });
}

/** 7.4 — add a new quick link */
function addLink(label, url) {
  const trimmedLabel = label.trim();
  const trimmedUrl   = url.trim();
  if (!trimmedLabel || !trimmedUrl) return;

  const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : Date.now().toString() + Math.random();

  links.push({ id: id, label: trimmedLabel, url: trimmedUrl });
  saveLinks();
  renderLinks();
}

/** 7.5 — remove a link by id */
function deleteLink(id) {
  links = links.filter(function (l) { return l.id !== id; });
  saveLinks();
  renderLinks();
}
