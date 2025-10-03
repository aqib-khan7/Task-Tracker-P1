// DOM Elements 
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const currentDate = document.getElementById('currentDate');
const themeToggle = document.getElementById('themeToggle');
const filterBtns = document.querySelectorAll('.filter-btn');
const emptyState = document.getElementById('emptyState');

// Modal elements for editing tasks
const editModal = document.getElementById('editModal');
const editTaskInput = document.getElementById('editTaskInput');
const closeModal = document.getElementById('closeModal');
const cancelEdit = document.getElementById('cancelEdit');
const saveEdit = document.getElementById('saveEdit');

// Statistics elements
const totalTasks = document.getElementById('totalTasks');
const pendingTasks = document.getElementById('pendingTasks');
const completedTasks = document.getElementById('completedTasks');


let tasks = []; 
let currentFilter = 'all';
let editingTaskId = null; 

// Constants
const STORAGE_KEY = 'taskTracker_tasks'; 
const THEME_KEY = 'taskTracker_theme'; 


function initApp() {
    displayCurrentDate();
    loadTasksFromStorage();
    initializeTheme();
    attachEventListeners();
    renderTasks();
    updateStatistics();
}


function displayCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    currentDate.textContent = now.toLocaleDateString('en-US', options);
}


function loadTasksFromStorage() {
    try {
        const storedTasks = localStorage.getItem(STORAGE_KEY);
        if (storedTasks) {
            tasks = JSON.parse(storedTasks);
        }
    } catch (error) {
        console.error('Error loading tasks from storage:', error);
        tasks = []; 
    }
}


function saveTasksToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('Error saving tasks to storage:', error);
    }
}


function initializeTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    
    if (savedTheme) {
        setTheme(savedTheme);
    } else {
        // Check system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(prefersDark ? 'dark' : 'light');
    }
}

/**
 * Set the theme of the application
 * @param {string} theme - Either 'light' or 'dark'
 */
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const themeIcon = themeToggle.querySelector('.theme-icon');
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem(THEME_KEY, theme);
}


//  * Toggle between light and dark themes
 
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}


function attachEventListeners() {
    // Add task button click
    addTaskBtn.addEventListener('click', handleAddTask);
    
    // Enter key press in task input
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAddTask();
        }
    });
    
    // Theme toggle button
    themeToggle.addEventListener('click', toggleTheme);
    
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            setActiveFilter(filter);
        });
    });
    
    
    closeModal.addEventListener('click', closeEditModal);
    cancelEdit.addEventListener('click', closeEditModal);
    saveEdit.addEventListener('click', handleSaveEdit);
    
    
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
   
    editTaskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSaveEdit();
        }
    });
    
   
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && editModal.classList.contains('active')) {
            closeEditModal();
        }
    });
}

/**
 * @returns {string} Unique identifier
 */
function generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}


//  Handle adding a new task

function handleAddTask() {
    const taskText = taskInput.value.trim();
    
    
    if (taskText === '') {
        taskInput.focus();
        return;
    }
    

    const newTask = {
        id: generateId(),
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    
    tasks.unshift(newTask); 
    
    
    taskInput.value = '';
    
    
    saveTasksToStorage();
    renderTasks();
    updateStatistics();
    
    // Give feedback to user
    taskInput.focus();
}

/**
 * toggling task completion status
 * @param {string} id - Task ID to toggle
 */
function handleToggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        renderTasks();
        updateStatistics();
    }
}

/**
 * editing a task
 * @param {string} id - Task ID to edit
 */
function handleEditTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        editingTaskId = id;
        editTaskInput.value = task.text;
        editModal.classList.add('active');
        editTaskInput.focus();
        editTaskInput.select(); // Select all text for easy editing
    }
}


function handleSaveEdit() {
    const newText = editTaskInput.value.trim();
    
    if (newText === '') {
        editTaskInput.focus();
        return;
    }
    
    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
        task.text = newText;
        saveTasksToStorage();
        renderTasks();
        updateStatistics();
    }
    
    closeEditModal();
}


function closeEditModal() {
    editModal.classList.remove('active');
    editingTaskId = null;
    editTaskInput.value = '';
}

/**
 * deleting a task 
 * @param {string} id - Task ID to delete
 */
function handleDeleteTask(id) {
    const taskElement = document.querySelector(`[data-task-id="${id}"]`);
    
    if (taskElement) {
        // Add removing animation class
        taskElement.classList.add('removing');
        
        // Wait for animation to complete before actually removing
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasksToStorage();
            renderTasks();
            updateStatistics();
        }, 300); // Match the animation duration in CSS
    }
}

/**
 * @param {string} filter - Filter type: 'all', 'pending', or 'completed'
 */
function setActiveFilter(filter) {
    currentFilter = filter;
    
    // Update active button
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    renderTasks();
}

/**
 * @returns {Array} Filtered tasks array
 */
function getFilteredTasks() {
    switch (currentFilter) {
        case 'completed':
            return tasks.filter(task => task.completed);
        case 'pending':
            return tasks.filter(task => !task.completed);
        default:
            return tasks;
    }
}

/**
 * @param {Object} task - Task object
 * @returns {HTMLElement} Task list item element
 */
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.setAttribute('data-task-id', task.id);
    
    li.innerHTML = `
        <div class="task-checkbox ${task.completed ? 'completed' : ''}" 
             onclick="handleToggleTask('${task.id}')"></div>
        <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
        <div class="task-actions">
            <button class="task-btn edit-btn" onclick="handleEditTask('${task.id}')" 
                    title="Edit task">✏️</button>
            <button class="task-btn delete-btn" onclick="handleDeleteTask('${task.id}')" 
                    title="Delete task">🗑️</button>
        </div>
    `;
    
    return li;
}

/**
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    // Clear current tasks
    taskList.innerHTML = '';
    
    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        
        // Create and append task elements
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
        });
    }
}


function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}


window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    // Only auto-update if user hasn't manually set a preference
    if (!localStorage.getItem(THEME_KEY)) {
        setTheme(e.matches ? 'dark' : 'light');
    }
});


document.addEventListener('DOMContentLoaded', initApp);


window.handleToggleTask = handleToggleTask;
window.handleEditTask = handleEditTask;
window.handleDeleteTask = handleDeleteTask;