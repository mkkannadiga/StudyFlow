
// STUDYFLOW - Student Task Management System

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const subjectInput = document.getElementById("subjectInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDate");
const taskList = document.getElementById("taskList");

let tasks = JSON.parse(localStorage.getItem("studyflowTasks")) || [];
let editTaskId = null;

// Display current date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Save tasks
function saveTasks() {
    localStorage.setItem("studyflowTasks", JSON.stringify(tasks));
}

// Add or update task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskData = {
        title: taskInput.value.trim(),
        subject: subjectInput.value,
        priority: priorityInput.value,
        dueDate: dueDateInput.value
    };

    if (!taskData.title || !taskData.subject) return;

    if (editTaskId !== null) {
        const task = tasks.find(t => t.id === editTaskId);

        if (task) {
            Object.assign(task, taskData);
        }

        editTaskId = null;
        document.querySelector(".primary-btn").textContent =
            "+ Add New Task";
    } else {
        tasks.push({
            id: Date.now(),
            ...taskData,
            completed: false
        });
    }

    saveTasks();
    renderTasks();
    taskForm.reset();
});

// Render all tasks
function renderTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <span>📝</span>
                <h3>No tasks yet</h3>
                <p>Add your first study task to get started.</p>
            </div>`;
    }

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        const title = document.createElement("h4");
        title.textContent = task.title;

        if (task.completed) {
            title.style.textDecoration = "line-through";
            title.style.color = "#85899e";
        }

        const details = document.createElement("p");
        details.textContent =
            `${task.subject} • ${task.priority} Priority` +
            (task.dueDate ? ` • Due: ${task.dueDate}` : "");

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Complete";
        completeBtn.className = "complete-btn";
        completeBtn.onclick = () => toggleTask(task.id);

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.onclick = () => editTask(task.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteTask(task.id);

        actions.append(completeBtn, editBtn, deleteBtn);
        item.append(title, details, actions);
        taskList.appendChild(item);
    });

    updateDashboard();
}

// Complete or undo task
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);

    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    taskInput.value = task.title;
    subjectInput.value = task.subject;
    priorityInput.value = task.priority;
    dueDateInput.value = task.dueDate;

    editTaskId = id;

    document.querySelector(".primary-btn").textContent =
        "Update Task";

    taskInput.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// Delete task
function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    if (editTaskId === id) {
        editTaskId = null;
        taskForm.reset();
        document.querySelector(".primary-btn").textContent =
            "+ Add New Task";
    }

    saveTasks();
    renderTasks();
}

// Update dashboard statistics
function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("circlePercent").textContent =
        percentage + "%";

    document.getElementById("progressCompleted").textContent =
        completed;

    document.getElementById("progressPending").textContent =
        pending;

    document.getElementById("taskCount").textContent =
        total + (total === 1 ? " task" : " tasks");

    document.querySelector(".progress-circle").style.background =
        `conic-gradient(#635bdb ${percentage * 3.6}deg, #eeedfa 0deg)`;
}

// Initial loading
renderTasks();
                  
