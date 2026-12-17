# Requirements Document

## Introduction

The To-Do List Life Dashboard is a client-side single-page web application built with HTML, CSS, and vanilla JavaScript. It serves as a personal productivity hub displayed in the browser, requiring no backend or build toolchain. All user data persists exclusively through the browser's Local Storage API. The project is structured with one CSS file inside `css/` and one JavaScript file inside `js/`.

## Glossary

| Term | Definition |
|------|-----------|
| **Dashboard** | The single HTML page that hosts all widgets |
| **Greeting Widget** | The section showing current time, date, and a time-based salutation |
| **Focus Timer** | A 25-minute countdown Pomodoro-style timer widget |
| **To-Do List** | The task management widget for creating and tracking tasks |
| **Quick Links** | A widget of user-defined shortcut buttons to external URLs |
| **Local Storage** | The browser's `window.localStorage` key-value persistence API |
| **Task** | A single to-do item with text content and a completion state |
| **Quick Link** | A user-defined label and URL pair rendered as a clickable button |

---

## Requirements

### Requirement 1: Greeting Widget — Time and Date Display

**User Story:** As a user, I want to see the current time and date at a glance so that I can stay oriented throughout my day.

#### Acceptance Criteria

1.1 THE Dashboard SHALL display the current time in HH:MM:SS format, updating every second.

1.2 THE Dashboard SHALL display the current date in a human-readable format showing the full weekday name, day, month, and year (e.g., "Thursday, 17 December 2026").

1.3 WHEN the page loads, THE Dashboard SHALL immediately render the time and date without requiring any user interaction.

### Requirement 2: Greeting Widget — Contextual Greeting

**User Story:** As a user, I want to see a greeting that reflects the time of day so that the dashboard feels personal and contextually aware.

#### Acceptance Criteria

2.1 WHEN the current hour is between 05:00 and 11:59, THE Dashboard SHALL display the greeting "Good Morning".

2.2 WHEN the current hour is between 12:00 and 17:59, THE Dashboard SHALL display the greeting "Good Afternoon".

2.3 WHEN the current hour is between 18:00 and 20:59, THE Dashboard SHALL display the greeting "Good Evening".

2.4 WHEN the current hour is between 21:00 and 04:59, THE Dashboard SHALL display the greeting "Good Night".

### Requirement 3: Focus Timer — Countdown

**User Story:** As a user, I want a 25-minute focus timer so that I can use the Pomodoro technique to manage my concentration sessions.

#### Acceptance Criteria

3.1 THE Focus Timer SHALL initialize with a countdown value of 25:00 (twenty-five minutes, zero seconds).

3.2 WHILE the Focus Timer is running, THE Focus Timer SHALL decrement the displayed time by one second on each elapsed second.

3.3 WHEN the Focus Timer reaches 00:00, THE Focus Timer SHALL stop automatically and SHALL alert the user that the session is complete.

3.4 THE Focus Timer SHALL display the remaining time in MM:SS format at all times.

### Requirement 4: Focus Timer — Controls

**User Story:** As a user, I want Start, Stop, and Reset controls on the timer so that I can manage my focus sessions flexibly.

#### Acceptance Criteria

4.1 WHEN the user clicks Start and the timer is not already running, THE Focus Timer SHALL begin counting down from the currently displayed time.

4.2 WHEN the user clicks Stop and the timer is running, THE Focus Timer SHALL pause the countdown and retain the current remaining time.

4.3 WHEN the user clicks Reset, THE Focus Timer SHALL stop any active countdown and SHALL restore the display to 25:00.

4.4 IF the user clicks Start while the timer is already running, THEN THE Focus Timer SHALL ignore the action and continue counting down uninterrupted.

### Requirement 5: To-Do List — Task Creation

**User Story:** As a user, I want to add tasks to my list so that I can capture things I need to do.

#### Acceptance Criteria

5.1 THE To-Do List SHALL provide a text input field and an Add button for entering new tasks.

5.2 WHEN the user submits a non-empty task via the Add button or the Enter key, THE To-Do List SHALL append the new task to the list and SHALL clear the input field.

5.3 IF the user attempts to submit an empty or whitespace-only input, THEN THE To-Do List SHALL NOT add a task and SHALL retain focus on the input field.

5.4 WHEN a task is added, THE To-Do List SHALL save the updated task list to Local Storage immediately.

### Requirement 6: To-Do List — Task Editing

**User Story:** As a user, I want to edit existing tasks so that I can correct or refine what I wrote.

#### Acceptance Criteria

6.1 THE To-Do List SHALL provide an Edit control on each task item.

6.2 WHEN the user activates the Edit control on a task, THE To-Do List SHALL replace the task's display text with an editable input pre-filled with the current task text.

6.3 WHEN the user confirms an edit with a non-empty value, THE To-Do List SHALL update the task text and SHALL return the item to its read-only display state.

6.4 IF the user confirms an edit with an empty or whitespace-only value, THEN THE To-Do List SHALL NOT update the task and SHALL restore the original text.

6.5 WHEN a task is successfully edited, THE To-Do List SHALL save the updated task list to Local Storage immediately.

### Requirement 7: To-Do List — Task Completion

**User Story:** As a user, I want to mark tasks as done so that I can track my progress.

#### Acceptance Criteria

7.1 THE To-Do List SHALL render each task with a checkbox or toggle control indicating its completion state.

7.2 WHEN the user toggles the completion control on an incomplete task, THE To-Do List SHALL mark that task as done and SHALL apply a visual distinction (e.g., strikethrough) to its text.

7.3 WHEN the user toggles the completion control on a completed task, THE To-Do List SHALL mark that task as incomplete and SHALL remove the done visual distinction.

7.4 WHEN a task's completion state changes, THE To-Do List SHALL save the updated task list to Local Storage immediately.

### Requirement 8: To-Do List — Task Deletion

**User Story:** As a user, I want to delete tasks I no longer need so that my list stays relevant.

#### Acceptance Criteria

8.1 THE To-Do List SHALL provide a Delete control on each task item.

8.2 WHEN the user activates the Delete control on a task, THE To-Do List SHALL remove that task from the list permanently.

8.3 WHEN a task is deleted, THE To-Do List SHALL save the updated task list to Local Storage immediately.

### Requirement 9: To-Do List — Persistence

**User Story:** As a user, I want my tasks to survive page refreshes so that I never lose my list.

#### Acceptance Criteria

9.1 WHEN the page loads, THE To-Do List SHALL read all previously saved tasks from Local Storage and SHALL render them in the order they were saved.

9.2 IF no tasks are found in Local Storage on page load, THEN THE To-Do List SHALL render an empty list without errors.

### Requirement 10: Quick Links — Adding Links

**User Story:** As a user, I want to add shortcut buttons to my favourite websites so that I can open them with a single click.

#### Acceptance Criteria

10.1 THE Quick Links widget SHALL provide input fields for a label and a URL, plus an Add button, to create a new Quick Link.

10.2 WHEN the user submits a Quick Link with both a non-empty label and a non-empty URL, THE Quick Links widget SHALL create a new button and SHALL clear the input fields.

10.3 IF the user attempts to submit a Quick Link with an empty label or empty URL, THEN THE Quick Links widget SHALL NOT add the link and SHALL retain the input values.

10.4 WHEN a Quick Link is added, THE Quick Links widget SHALL save the updated links list to Local Storage immediately.

### Requirement 11: Quick Links — Opening Links

**User Story:** As a user, I want clicking a Quick Link button to open the target website so that I can navigate instantly.

#### Acceptance Criteria

11.1 WHEN the user clicks a Quick Link button, THE Dashboard SHALL open the associated URL in a new browser tab.

11.2 THE Dashboard SHALL display each Quick Link using its user-defined label as the button text.

### Requirement 12: Quick Links — Deleting Links

**User Story:** As a user, I want to remove Quick Links I no longer need so that my shortcuts stay tidy.

#### Acceptance Criteria

12.1 THE Quick Links widget SHALL provide a Delete control on each Quick Link button.

12.2 WHEN the user activates the Delete control on a Quick Link, THE Quick Links widget SHALL remove that link permanently.

12.3 WHEN a Quick Link is deleted, THE Quick Links widget SHALL save the updated links list to Local Storage immediately.

### Requirement 13: Quick Links — Persistence

**User Story:** As a user, I want my Quick Links to survive page refreshes so that my shortcuts are always available.

#### Acceptance Criteria

13.1 WHEN the page loads, THE Quick Links widget SHALL read all previously saved links from Local Storage and SHALL render them as buttons.

13.2 IF no Quick Links are found in Local Storage on page load, THEN THE Quick Links widget SHALL render an empty links area without errors.

### Requirement 14: Technical Constraints

**User Story:** As a developer, I want the project to follow a simple, constraint-driven structure so that the codebase remains maintainable and dependency-free.

#### Acceptance Criteria

14.1 THE Dashboard SHALL be implemented using only HTML, CSS, and vanilla JavaScript with no external frameworks or libraries.

14.2 THE Dashboard SHALL store and retrieve all persistent data using only the browser Local Storage API with no backend server.

14.3 THE Dashboard's CSS SHALL reside in a single file inside the `css/` directory.

14.4 THE Dashboard's JavaScript SHALL reside in a single file inside the `js/` directory.

14.5 THE Dashboard SHALL function correctly in current stable versions of Chrome, Firefox, Edge, and Safari.
