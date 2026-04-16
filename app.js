// ---- Helpers ----
const pad2 = (n) => String(n).padStart(2, "0");
const toKey = (date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const startOfMonth = (year, monthIndex) => new Date(year, monthIndex, 1);
const endOfMonth = (year, monthIndex) => new Date(year, monthIndex + 1, 0);

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatHuman(date) {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ---- Storage ----
const STORAGE_KEY = "calendar_todos_v1";
const EVENTS_STORAGE_KEY = "calendar_events_v1";

// shape:
// {
//   "2026-01-09": [{ id, text, done, createdAt }, ... ],
//   "2026-01-10": [...]
// }
function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ---- Event Storage ----
// shape:
// {
//   "2026-01-09": [{ id, text, createdAt }, ... ],
//   "2026-01-10": [...]
// }
function loadEvents() {
  try {
    return JSON.parse(localStorage.getItem(EVENTS_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveEvents(events) {
  localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
}

// ---- State ----
let data = loadData();
let events = loadEvents();
let selectedDate = new Date();
let viewYear = selectedDate.getFullYear();
let viewMonth = selectedDate.getMonth(); // 0-11

// ---- Elements ----
const gridEl = document.getElementById("grid");
const monthLabelEl = document.getElementById("monthLabel");
const selectedLabelEl = document.getElementById("selectedLabel");

const prevBtn = document.getElementById("prevMonth");
const nextBtn = document.getElementById("nextMonth");
const todayBtn = document.getElementById("todayBtn");

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoListEl = document.getElementById("todoList");
const countLabelEl = document.getElementById("countLabel");
const clearDoneBtn = document.getElementById("clearDoneBtn");

const eventForm = document.getElementById("eventForm");
const eventInput = document.getElementById("eventInput");
const eventListEl = document.getElementById("eventList");
const eventCountLabelEl = document.getElementById("eventCountLabel");

// ---- Calendar Rendering ----
function renderCalendar() {
  gridEl.innerHTML = "";

  const first = startOfMonth(viewYear, viewMonth);
  const last = endOfMonth(viewYear, viewMonth);

  // Month label
  monthLabelEl.textContent = first.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  selectedLabelEl.textContent = `Selected: ${formatHuman(selectedDate)}`;

  // Build a 6-week grid (42 cells)
  // We start from the Sunday of the week containing the 1st day of month.
  const startOffset = first.getDay(); // 0=Sun
  const gridStart = addDays(first, -startOffset);

  for (let i = 0; i < 42; i++) {
    const day = addDays(gridStart, i);
    const dayKey = toKey(day);

    const cell = document.createElement("div");
    cell.className = "day";
    cell.setAttribute("role", "gridcell");
    cell.tabIndex = 0;

    const inCurrentMonth = day.getMonth() === viewMonth;
    if (!inCurrentMonth) cell.classList.add("muted");

    if (toKey(day) === toKey(selectedDate)) cell.classList.add("selected");

    // Day number
    const num = document.createElement("div");
    num.className = "num";
    num.textContent = day.getDate();

    // Badge shows count of todos for that day
    const badge = document.createElement("div");
    badge.className = "badge";

    const todos = data[dayKey] || [];
    const openCount = todos.filter((t) => !t.done).length;

    if (todos.length === 0) {
      badge.textContent = "—";
    } else {
      badge.textContent = `${openCount}/${todos.length} tasks`;
      badge.classList.add("has-todos");
    }

    // Event indicators
    const dayEvents = events[dayKey] || [];
    const eventIndicators = document.createElement("div");
    eventIndicators.className = "event-indicators";
    
    for (let j = 0; j < dayEvents.length; j++) {
      const indicator = document.createElement("div");
      indicator.className = "event-indicator";
      eventIndicators.appendChild(indicator);
    }

    cell.appendChild(num);
    cell.appendChild(badge);
    if (dayEvents.length > 0) {
      cell.appendChild(eventIndicators);
    }

    cell.addEventListener("click", () => {
      selectedDate = day;
      // If user clicks a muted day (prev/next month), auto-navigate (autonomous feel)
      if (!inCurrentMonth) {
        viewYear = day.getFullYear();
        viewMonth = day.getMonth();
      }
      renderAll();
    });

    cell.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") cell.click();
    });

    gridEl.appendChild(cell);
  }
}

// ---- Todo Rendering ----
function getSelectedTodos() {
  const key = toKey(selectedDate);
  if (!data[key]) data[key] = [];
  return data[key];
}

function getMonthTodos() {
  // Get all todos for the current viewing month with their dates
  const allTodos = [];
  const first = startOfMonth(viewYear, viewMonth);
  const last = endOfMonth(viewYear, viewMonth);
  
  let current = first;
  while (current <= last) {
    const key = toKey(current);
    const dayTodos = data[key] || [];
    dayTodos.forEach((todo) => {
      allTodos.push({ ...todo, date: new Date(current) });
    });
    current = addDays(current, 1);
  }
  
  return allTodos;
}

function renderTodos() {
  const monthTodos = getMonthTodos();

  todoListEl.innerHTML = "";

  const openCount = monthTodos.filter((t) => !t.done).length;
  const monthName = startOfMonth(viewYear, viewMonth).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  
  countLabelEl.textContent =
    monthTodos.length === 0
      ? `No tasks for ${monthName}`
      : `${openCount} open / ${monthTodos.length} total — ${monthName}`;

  for (const item of monthTodos) {
    const li = document.createElement("li");
    li.className = "todo-item";
    if (item.done) li.classList.add("done");

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!item.done;
    cb.addEventListener("change", () => {
      // Find and update the original todo in data
      for (const dateKey in data) {
        const todo = data[dateKey].find((t) => t.id === item.id);
        if (todo) {
          todo.done = cb.checked;
          break;
        }
      }
      saveData(data);
      renderAll(); // refresh badge counts too
    });

    const textContainer = document.createElement("div");
    textContainer.className = "text-container";

    const text = document.createElement("div");
    text.className = "text";
    text.textContent = item.text;

    const date = document.createElement("div");
    date.className = "date";
    date.textContent = formatHuman(item.date);

    textContainer.appendChild(text);
    textContainer.appendChild(date);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "del";
    del.textContent = "Delete";
    del.addEventListener("click", () => {
      // Find which date this todo belongs to and remove it
      for (const dateKey in data) {
        data[dateKey] = data[dateKey].filter((t) => t.id !== item.id);
        if (data[dateKey].length === 0) delete data[dateKey];
      }
      saveData(data);
      renderAll();
    });

    li.appendChild(cb);
    li.appendChild(textContainer);
    li.appendChild(del);

    todoListEl.appendChild(li);
  }
}

// ---- Events Rendering ----
function getAllEvents() {
  // Get all events from all dates with their dates
  const allEvents = [];
  
  for (const dateKey in events) {
    const dateEvents = events[dateKey] || [];
    const [year, month, day] = dateKey.split('-');
    const eventDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    
    dateEvents.forEach((event) => {
      allEvents.push({ ...event, date: eventDate });
    });
  }
  
  // Sort by date (newest first)
  allEvents.sort((a, b) => b.date - a.date);
  
  return allEvents;
}

function renderEvents() {
  const allEvents = getAllEvents();

  eventListEl.innerHTML = "";

  eventCountLabelEl.textContent =
    allEvents.length === 0
      ? "No events"
      : `${allEvents.length} event${allEvents.length !== 1 ? 's' : ''}`;

  for (const item of allEvents) {
    const li = document.createElement("li");
    li.className = "event-item";

    const textContainer = document.createElement("div");
    textContainer.className = "text-container";

    const text = document.createElement("div");
    text.className = "text";
    text.textContent = item.text;

    const date = document.createElement("div");
    date.className = "date";
    date.textContent = formatHuman(item.date);

    textContainer.appendChild(text);
    textContainer.appendChild(date);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "del";
    del.textContent = "Delete";
    del.addEventListener("click", () => {
      // Find which date this event belongs to and remove it
      for (const dateKey in events) {
        events[dateKey] = events[dateKey].filter((e) => e.id !== item.id);
        if (events[dateKey].length === 0) delete events[dateKey];
      }
      saveEvents(events);
      renderAll();
    });

    li.appendChild(textContainer);
    li.appendChild(del);

    eventListEl.appendChild(li);
  }
}

// ---- Actions ----
todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  const key = toKey(selectedDate);
  const todos = getSelectedTodos();

  todos.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    done: false,
    createdAt: Date.now(),
  });

  data[key] = todos;
  saveData(data);

  todoInput.value = "";
  todoInput.focus();
  renderAll();
});

clearDoneBtn.addEventListener("click", () => {
  // Clear done items from entire month
  for (const dateKey in data) {
    data[dateKey] = data[dateKey].filter((t) => !t.done);
    if (data[dateKey].length === 0) delete data[dateKey];
  }
  saveData(data);
  renderAll();
});

prevBtn.addEventListener("click", () => {
  viewMonth -= 1;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear -= 1;
  }
  renderAll();
});

nextBtn.addEventListener("click", () => {
  viewMonth += 1;
  if (viewMonth > 11) {
    viewMonth = 0;
    viewYear += 1;
  }
  renderAll();
});

todayBtn.addEventListener("click", () => {
  selectedDate = new Date();
  viewYear = selectedDate.getFullYear();
  viewMonth = selectedDate.getMonth();
  renderAll();
});

eventForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = eventInput.value.trim();
  if (!text) return;

  const key = toKey(selectedDate);
  if (!events[key]) events[key] = [];

  events[key].unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    createdAt: Date.now(),
  });

  saveEvents(events);

  eventInput.value = "";
  eventInput.focus();
  renderAll();
});

// ---- Render All ----
function renderAll() {
  renderCalendar();
  renderTodos();
  renderEvents();
}

renderAll();
