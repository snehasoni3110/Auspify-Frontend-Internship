const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const errorText = document.getElementById("error");
const emptyText = document.getElementById("emptyText");
const countText = document.getElementById("count");
const clearBtn = document.getElementById("clearBtn");
const filterButtons = document.querySelectorAll(".filters button");

let tasks = loadTasks();
let currentFilter = "all";

// read saved tasks from the browser
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem("tasks")) || [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// draw the list again whenever something changes
function showTasks() {
  taskList.innerHTML = "";

  const visibleTasks = tasks.filter(function (task) {
    if (currentFilter === "pending") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  visibleTasks.forEach(function (task) {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Mark as completed: " + task.text);
    checkbox.addEventListener("change", function () {
      toggleTask(task.id);
    });

    const text = document.createElement("span");
    text.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", function () {
      deleteTask(task.id);
    });

    li.append(checkbox, text, deleteBtn);
    taskList.appendChild(li);
  });

  emptyText.textContent = visibleTasks.length === 0 ? "No tasks to show." : "";

  const pending = tasks.filter(function (task) {
    return !task.done;
  }).length;
  countText.textContent = pending + (pending === 1 ? " task left" : " tasks left");
}

function addTask(text) {
  tasks.push({ id: Date.now(), text: text, done: false });
  saveTasks();
  showTasks();
}

function toggleTask(id) {
  tasks = tasks.map(function (task) {
    if (task.id === id) {
      return { id: task.id, text: task.text, done: !task.done };
    }
    return task;
  });
  saveTasks();
  showTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });
  saveTasks();
  showTasks();
}

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (text === "") {
    errorText.textContent = "Please type a task first.";
    return;
  }

  errorText.textContent = "";
  addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(function (other) {
      other.classList.toggle("active", other === button);
    });
    showTasks();
  });
});

clearBtn.addEventListener("click", function () {
  tasks = tasks.filter(function (task) {
    return !task.done;
  });
  saveTasks();
  showTasks();
});

showTasks();
