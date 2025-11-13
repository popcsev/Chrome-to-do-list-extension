// Global state
let obsidianFolderHandle = null;
let todos = [];
let settings = {
  name: '',
  backgroundUrl: '',
  notesFilePattern: 'Daily/{{date}}.md'
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  loadTodos();
  loadFocus();
  loadObsidianHandle();
  updateTime();
  setupEventListeners();

  // Update time every second
  setInterval(updateTime, 1000);
});

// ============ TIME & GREETING ============
function updateTime() {
  const now = new Date();
  const timeString = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  document.getElementById('time').textContent = timeString;
  updateGreeting(now.getHours());
}

function updateGreeting(hour) {
  const greetingElement = document.getElementById('greeting');
  let greeting = '';

  if (hour < 12) {
    greeting = 'Good morning';
  } else if (hour < 18) {
    greeting = 'Good afternoon';
  } else {
    greeting = 'Good evening';
  }

  if (settings.name) {
    greeting += `, ${settings.name}`;
  }

  greetingElement.textContent = greeting;
}

// ============ MAIN FOCUS ============
function loadFocus() {
  chrome.storage.local.get(['focus', 'focusDate'], (result) => {
    const today = new Date().toDateString();
    const focusInput = document.getElementById('focus-input');
    const focusDisplay = document.getElementById('focus-display');
    const focusQuestion = document.getElementById('focus-question');

    if (result.focus && result.focusDate === today) {
      focusInput.style.display = 'none';
      focusQuestion.style.display = 'none';
      focusDisplay.textContent = result.focus;
      focusDisplay.style.display = 'block';
    } else {
      focusInput.style.display = 'block';
      focusQuestion.style.display = 'block';
      focusDisplay.style.display = 'none';
    }
  });
}

function saveFocus(focusText) {
  const today = new Date().toDateString();
  chrome.storage.local.set({
    focus: focusText,
    focusDate: today
  }, () => {
    loadFocus();
  });
}

// ============ TO-DO LIST ============
function loadTodos() {
  chrome.storage.local.get(['todos', 'todosDate'], (result) => {
    const today = new Date().toDateString();

    if (result.todos && result.todosDate === today) {
      todos = result.todos;
    } else {
      todos = [];
    }

    renderTodos();
  });
}

function saveTodos() {
  const today = new Date().toDateString();
  chrome.storage.local.set({
    todos: todos,
    todosDate: today
  });
}

function addTodo(text) {
  if (!text.trim()) return;

  todos.push({
    id: Date.now(),
    text: text.trim(),
    completed: false
  });

  saveTodos();
  renderTodos();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    renderTodos();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  renderTodos();
}

function renderTodos() {
  const todoList = document.getElementById('todo-list');
  todoList.innerHTML = '';

  todos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });
}

// ============ OBSIDIAN NOTES ============
async function selectObsidianFolder() {
  try {
    // Request permission to access a directory
    obsidianFolderHandle = await window.showDirectoryPicker({
      mode: 'read'
    });

    // Save the handle for future use
    await saveObsidianHandle();

    document.getElementById('obsidian-status').textContent = `Vault: ${obsidianFolderHandle.name}`;
    document.getElementById('select-folder-btn').style.display = 'none';
    document.getElementById('refresh-notes-btn').style.display = 'inline-block';

    loadObsidianNotes();
  } catch (error) {
    console.error('Error selecting folder:', error);
    document.getElementById('obsidian-status').textContent = 'Error selecting vault';
  }
}

async function saveObsidianHandle() {
  if (!obsidianFolderHandle) return;

  // Store the handle in IndexedDB (Chrome storage doesn't support FileSystemHandle)
  const db = await openDB();
  const transaction = db.transaction(['handles'], 'readwrite');
  const store = transaction.objectStore('handles');
  await store.put(obsidianFolderHandle, 'obsidianFolder');
}

async function loadObsidianHandle() {
  try {
    const db = await openDB();
    const transaction = db.transaction(['handles'], 'readonly');
    const store = transaction.objectStore('handles');
    const handle = await store.get('obsidianFolder');

    if (handle) {
      // Verify permission
      const permission = await handle.queryPermission({ mode: 'read' });
      if (permission === 'granted') {
        obsidianFolderHandle = handle;
        document.getElementById('obsidian-status').textContent = `Vault: ${handle.name}`;
        document.getElementById('select-folder-btn').style.display = 'none';
        document.getElementById('refresh-notes-btn').style.display = 'inline-block';
        loadObsidianNotes();
      } else if (permission === 'prompt') {
        // Request permission again
        const newPermission = await handle.requestPermission({ mode: 'read' });
        if (newPermission === 'granted') {
          obsidianFolderHandle = handle;
          document.getElementById('obsidian-status').textContent = `Vault: ${handle.name}`;
          document.getElementById('select-folder-btn').style.display = 'none';
          document.getElementById('refresh-notes-btn').style.display = 'inline-block';
          loadObsidianNotes();
        }
      }
    }
  } catch (error) {
    console.error('Error loading Obsidian handle:', error);
  }
}

async function loadObsidianNotes() {
  if (!obsidianFolderHandle) return;

  try {
    const notesContainer = document.getElementById('notes-container');
    notesContainer.innerHTML = '<div style="text-align: center; opacity: 0.7;">Loading notes...</div>';

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];
    const notePath = settings.notesFilePattern.replace('{{date}}', today);

    // Navigate to the file
    const fileHandle = await getFileByPath(obsidianFolderHandle, notePath);

    if (fileHandle) {
      const file = await fileHandle.getFile();
      const content = await file.text();

      notesContainer.innerHTML = '';
      const noteItem = document.createElement('div');
      noteItem.className = 'note-item';

      const noteTitle = document.createElement('div');
      noteTitle.className = 'note-title';
      noteTitle.textContent = `Today's Note (${today})`;

      const noteContent = document.createElement('div');
      noteContent.className = 'note-content';
      noteContent.textContent = content || 'No content';

      noteItem.appendChild(noteTitle);
      noteItem.appendChild(noteContent);

      // Toggle expansion on click
      noteItem.addEventListener('click', () => {
        noteItem.classList.toggle('expanded');
      });

      notesContainer.appendChild(noteItem);
    } else {
      notesContainer.innerHTML = `<div style="text-align: center; opacity: 0.7;">No note found for today (${notePath})</div>`;
    }
  } catch (error) {
    console.error('Error loading notes:', error);
    document.getElementById('notes-container').innerHTML = '<div style="text-align: center; opacity: 0.7;">Error loading notes</div>';
  }
}

async function getFileByPath(dirHandle, path) {
  const parts = path.split('/');
  let currentHandle = dirHandle;

  try {
    for (let i = 0; i < parts.length - 1; i++) {
      currentHandle = await currentHandle.getDirectoryHandle(parts[i]);
    }

    const fileName = parts[parts.length - 1];
    return await currentHandle.getFileHandle(fileName);
  } catch (error) {
    return null;
  }
}

// IndexedDB helper
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('ObsidianDashboard', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('handles')) {
        db.createObjectStore('handles');
      }
    };
  });
}

// ============ SETTINGS ============
function loadSettings() {
  chrome.storage.local.get(['settings'], (result) => {
    if (result.settings) {
      settings = { ...settings, ...result.settings };
    }

    applySettings();
  });
}

function saveSettings() {
  chrome.storage.local.set({ settings: settings }, () => {
    applySettings();
  });
}

function applySettings() {
  // Apply background
  const background = document.getElementById('background');
  if (settings.backgroundUrl) {
    background.style.backgroundImage = `url(${settings.backgroundUrl})`;
  }

  // Update greeting
  updateGreeting(new Date().getHours());

  // Update modal inputs
  document.getElementById('name-input').value = settings.name || '';
  document.getElementById('background-url').value = settings.backgroundUrl || '';
  document.getElementById('notes-file-pattern').value = settings.notesFilePattern || 'Daily/{{date}}.md';
}

async function handleBackgroundUpload(file) {
  if (!file) return;

  try {
    // Convert image to base64 for storage
    const reader = new FileReader();
    reader.onload = (e) => {
      settings.backgroundUrl = e.target.result;
      saveSettings();
    };
    reader.readAsDataURL(file);
  } catch (error) {
    console.error('Error uploading background:', error);
  }
}

// ============ EVENT LISTENERS ============
function setupEventListeners() {
  // Focus input
  const focusInput = document.getElementById('focus-input');
  focusInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && focusInput.value.trim()) {
      saveFocus(focusInput.value);
    }
  });

  // Focus display - click to edit
  const focusDisplay = document.getElementById('focus-display');
  focusDisplay.addEventListener('click', () => {
    document.getElementById('focus-input').style.display = 'block';
    document.getElementById('focus-question').style.display = 'block';
    focusDisplay.style.display = 'none';
    document.getElementById('focus-input').focus();
  });

  // Todo input
  const todoInput = document.getElementById('todo-input');
  const addTodoBtn = document.getElementById('add-todo-btn');

  addTodoBtn.addEventListener('click', () => {
    addTodo(todoInput.value);
    todoInput.value = '';
  });

  todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addTodo(todoInput.value);
      todoInput.value = '';
    }
  });

  // Obsidian folder selection
  document.getElementById('select-folder-btn').addEventListener('click', selectObsidianFolder);
  document.getElementById('refresh-notes-btn').addEventListener('click', loadObsidianNotes);

  // Settings modal
  const modal = document.getElementById('settings-modal');
  const settingsIcon = document.getElementById('settings-icon');
  const closeBtn = document.querySelector('.close');

  settingsIcon.addEventListener('click', () => {
    modal.style.display = 'block';
  });

  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });

  // Save settings
  document.getElementById('save-settings-btn').addEventListener('click', () => {
    settings.name = document.getElementById('name-input').value;
    settings.backgroundUrl = document.getElementById('background-url').value;
    settings.notesFilePattern = document.getElementById('notes-file-pattern').value;
    saveSettings();
    modal.style.display = 'none';
  });

  // Background upload
  document.getElementById('upload-background-btn').addEventListener('click', () => {
    document.getElementById('background-file-input').click();
  });

  document.getElementById('background-file-input').addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleBackgroundUpload(e.target.files[0]);
    }
  });
}
