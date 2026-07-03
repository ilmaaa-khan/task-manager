// Base URL for the API. Since the backend also serves this frontend,
// a relative path works whether you run locally or deploy.
const API_URL = '/api';

let token = localStorage.getItem('token') || null;
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');
let currentFilter = 'all';
let allTasks = [];

// ---------- Elements ----------
const authScreen = document.getElementById('auth-screen');
const appScreen = document.getElementById('app-screen');

const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authError = document.getElementById('auth-error');

const userNameEl = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');

const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const taskError = document.getElementById('task-error');
const emptyMsg = document.getElementById('empty-msg');
const filterBtns = document.querySelectorAll('.filter-btn');

// ---------- Init ----------
function init() {
  if (token && currentUser) {
    showApp();
  } else {
    showAuth();
  }
}

function showAuth() {
  authScreen.classList.remove('hidden');
  appScreen.classList.add('hidden');
}

function showApp() {
  authScreen.classList.add('hidden');
  appScreen.classList.remove('hidden');
  userNameEl.textContent = `Hi, ${currentUser.name}`;
  loadTasks();
}

// ---------- Tab switching ----------
tabLogin.addEventListener('click', () => {
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
  authError.textContent = '';
});

tabRegister.addEventListener('click', () => {
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  registerForm.classList.remove('hidden');
  loginForm.classList.add('hidden');
  authError.textContent = '';
});

// ---------- Auth: Register ----------
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authError.textContent = '';

  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();

    if (!res.ok) {
      authError.textContent = data.message || 'Registration failed.';
      return;
    }

    saveSession(data.token, data.user);
    showApp();
  } catch (err) {
    authError.textContent = 'Could not reach the server. Is the backend running?';
  }
});

// ---------- Auth: Login ----------
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authError.textContent = '';

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (!res.ok) {
      authError.textContent = data.message || 'Login failed.';
      return;
    }

    saveSession(data.token, data.user);
    showApp();
  } catch (err) {
    authError.textContent = 'Could not reach the server. Is the backend running?';
  }
});

function saveSession(newToken, user) {
  token = newToken;
  currentUser = user;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

// ---------- Logout ----------
logoutBtn.addEventListener('click', () => {
  token = null;
  currentUser = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  showAuth();
});

// ---------- Tasks: helper for authenticated requests ----------
async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    // token expired/invalid -> force re-login
    logoutBtn.click();
    throw new Error('Session expired. Please log in again.');
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }
  return data;
}

// ---------- Load tasks ----------
async function loadTasks() {
  taskError.textContent = '';
  try {
    allTasks = await apiRequest('/tasks');
    renderTasks();
  } catch (err) {
    taskError.textContent = err.message;
  }
}

// ---------- Create task ----------
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  taskError.textContent = '';

  const title = document.getElementById('task-title').value.trim();
  const description = document.getElementById('task-desc').value.trim();
  const category = document.getElementById('task-category').value;
  const priority = document.getElementById('task-priority').value;
  const dueDate = document.getElementById('task-due').value;

  try {
    const newTask = await apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, description, category, priority, dueDate: dueDate || undefined }),
    });
    allTasks.unshift(newTask);
    renderTasks();
    taskForm.reset();
  } catch (err) {
    taskError.textContent = err.message;
  }
});

// ---------- Toggle complete ----------
async function toggleComplete(id, completed) {
  try {
    const updated = await apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ completed }),
    });
    allTasks = allTasks.map((t) => (t._id === id ? updated : t));
    renderTasks();
  } catch (err) {
    taskError.textContent = err.message;
  }
}

// ---------- Delete task ----------
async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  try {
    await apiRequest(`/tasks/${id}`, { method: 'DELETE' });
    allTasks = allTasks.filter((t) => t._id !== id);
    renderTasks();
  } catch (err) {
    taskError.textContent = err.message;
  }
}

// ---------- Filters ----------
filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ---------- Render ----------
function renderTasks() {
  let filtered = allTasks;
  if (currentFilter === 'active') filtered = allTasks.filter((t) => !t.completed);
  if (currentFilter === 'completed') filtered = allTasks.filter((t) => t.completed);

  taskList.innerHTML = '';

  if (filtered.length === 0) {
    emptyMsg.classList.remove('hidden');
    return;
  }
  emptyMsg.classList.add('hidden');

  filtered.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;

    const dueDateStr = task.dueDate
      ? new Date(task.dueDate).toLocaleDateString()
      : null;

    li.innerHTML = `
      <input type="checkbox" ${task.completed ? 'checked' : ''} />
      <div class="task-content">
        <div class="task-title">${escapeHtml(task.title)}</div>
        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
        <div class="task-meta">
          <span class="badge badge-category">${task.category}</span>
          <span class="badge badge-priority-${task.priority}">${task.priority}</span>
          ${dueDateStr ? `<span class="badge badge-due">📅 ${dueDateStr}</span>` : ''}
        </div>
      </div>
      <button class="delete-btn" title="Delete task">🗑️</button>
    `;

    li.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
      toggleComplete(task._id, e.target.checked);
    });
    li.querySelector('.delete-btn').addEventListener('click', () => {
      deleteTask(task._id);
    });

    taskList.appendChild(li);
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

init();
