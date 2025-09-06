document.addEventListener("DOMContentLoaded", loadTasks);

// DOM Elements
const taskInput = document.getElementById("task-input");
const taskDateInput = document.getElementById("task-date");
const calendarIcon = document.getElementById("calendar-icon");
const addTaskBtn = document.getElementById("add-task-btn");
const taskList = document.getElementById("task-list");
const pendingTaskCount = document.getElementById("pending-tasks");
const clearAllBtn = document.getElementById("clear-all-btn");

// Variables
let selectedDate = "";

// Event Listeners
calendarIcon.addEventListener("click", () => taskDateInput.showPicker());
taskDateInput.addEventListener("change", (e) => selectedDate = e.target.value);
addTaskBtn.addEventListener("click", addTask);
clearAllBtn.addEventListener("click", clearAllTasks);

// Add Task
function addTask() {
    const taskText = taskInput.value.trim();
    if (taskText === "" || selectedDate === "") {
        alert("Please enter a task and select a due date.");
        return;
    }

    const taskItem = createTaskElement(taskText, false, selectedDate);
    taskList.appendChild(taskItem);
    saveTaskToLocalStorage(taskText, false, selectedDate);

    taskInput.value = "";
    selectedDate = "";
    enableEditButtons();
    updatePendingTasks();
}

// Create Task Element
function createTaskElement(taskText, isCompleted, taskDate) {
    const li = document.createElement("li");
    const daysLeft = calculateDaysLeft(taskDate);
    const daysLeftText = daysLeft === 0
        ? "Task Overdue"
        : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
    const color = daysLeft < 3 ? "red" : daysLeft <= 5 ? "orange" : "green";

    li.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${isCompleted ? "checked" : ""}>
      <span class="task-text ${isCompleted ? "completed" : ""}">${taskText}</span>
      <span class="days-left" style="color:${color};" data-date="${taskDate}">${daysLeftText}</span>
      <button class="edit-btn">✏️</button>
      <button class="delete-btn">❌</button>
    `;

    const deleteBtn = li.querySelector(".delete-btn");
    const taskTextElement = li.querySelector(".task-text");

    // Checkbox functionality
    li.querySelector(".task-checkbox").addEventListener("change", (e) => {
        const isChecked = e.target.checked;
        taskTextElement.classList.toggle("completed", isChecked);
        const currentText = taskTextElement.textContent;
        const currentDate = li.querySelector(".days-left").getAttribute("data-date");

        updateTaskStatus(currentText, isChecked, currentDate);
    });

    // Delete task
    deleteBtn.addEventListener("click", () => {
        removeTaskFromLocalStorage(taskText);
        li.remove();
        updatePendingTasks();
    });

    return li;
}

// Calculate Days Left
function calculateDaysLeft(taskDate) {
    const today = new Date();
    const dueDate = new Date(taskDate);
    const timeDiff = dueDate - today;
    const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    return daysLeft < 0 ? 0 : daysLeft;
}

// Local Storage Functions
function saveTaskToLocalStorage(taskText, isCompleted, taskDate) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push({ text: taskText, completed: isCompleted, date: taskDate });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateTaskinLocalStorage(oldText, newText, newDate) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.map(task =>
        task.text === oldText
            ? { text: newText, completed: task.completed, date: newDate }
            : task
    );
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Update completion status
function updateTaskStatus(taskText, isCompleted, taskDate) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.map(task =>
        task.text === taskText
            ? { text: task.text, completed: isCompleted, date: task.date }
            : task
    );
    localStorage.setItem("tasks", JSON.stringify(tasks));
    updatePendingTasks();
}

function removeTaskFromLocalStorage(taskText) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.filter(task => task.text !== taskText);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Load Tasks
function loadTasks() {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.sort((a, b) => calculateDaysLeft(a.date) - calculateDaysLeft(b.date));

    taskList.innerHTML = "";
    tasks.forEach(task => {
        const taskItem = createTaskElement(task.text, task.completed, task.date);
        taskList.appendChild(taskItem);
    });

    enableEditButtons();
    updatePendingTasks();
}

// Update Pending Tasks
function updatePendingTasks() {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    let pendingCount = tasks.filter(task => !task.completed).length;
    pendingTaskCount.textContent = `You have ${pendingCount} pending tasks.`;
    clearAllBtn.style.display = tasks.length > 0 ? "inline-block" : "none";
}

// Clear All Tasks
function clearAllTasks() {
    localStorage.removeItem("tasks");
    taskList.innerHTML = "";
    updatePendingTasks();
}

// Edit Button Functionality
function enableEditButtons() {
    const editButtons = document.querySelectorAll(".edit-btn");
    editButtons.forEach(btn => {
        btn.onclick = () => {
            const li = btn.parentElement;
            const taskTextElement = li.querySelector(".task-text");
            const daysLeftElement = li.querySelector(".days-left");
            const checkbox = li.querySelector(".task-checkbox");

            const oldText = taskTextElement.textContent;
            const oldDate = daysLeftElement.getAttribute("data-date") || selectedDate;
            const wasCompleted = checkbox.checked;

            const textInput = document.createElement("input");
            textInput.type = "text";
            textInput.value = oldText;
            textInput.classList.add("edit-input");

            const dateInput = document.createElement("input");
            dateInput.type = "date";
            dateInput.value = oldDate;
            dateInput.classList.add("edit-date");

            const saveBtn = document.createElement("button");
            saveBtn.textContent = "💾";
            saveBtn.classList.add("save-btn");

            // Replace elements with inputs
            li.replaceChild(textInput, taskTextElement);
            li.replaceChild(dateInput, daysLeftElement);
            li.replaceChild(saveBtn, btn);

            saveBtn.addEventListener("click", () => {
                const newText = textInput.value.trim();
                const newDate = dateInput.value;

                if (!newText || !newDate) {
                    alert("Task and date cannot be empty");
                    return;
                }

                updateTaskinLocalStorage(oldText, newText, newDate);

                const newTaskItem = createTaskElement(newText, wasCompleted, newDate);
                li.replaceWith(newTaskItem);

                enableEditButtons();
                updatePendingTasks();
            });
        };
    });
}
