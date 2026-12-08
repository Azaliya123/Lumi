
const openForm = document.getElementById("openForm");
const taskForm = document.getElementById("taskForm");
const cancelForm = document.getElementById("cancelForm");
const confirmModal = document.getElementById("confirmModal");
const cancelDelete = document.getElementById("cancelDelete");
const confirmDelete = document.getElementById("confirmDelete");
const progressCount = document.getElementById("progressCount");
const progressFill = document.getElementById("progressFill");
const motivationText = document.getElementById("motivationText");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const saveTask = document.getElementById("saveTask");
const tasksList = document.getElementById("tasksList");
const editModal = document.getElementById("editModal");
const editTitle = document.getElementById("editTitle");
const editDescription = document.getElementById("editDescription");
const cancelEdit = document.getElementById("cancelEdit");
const saveEdit = document.getElementById("saveEdit");
let tasks = [];
let taskToDelete = null;
let taskToEdit = null;
const homeLink = document.getElementById("homeLink");
const tasksLink = document.getElementById("tasksLink");
const calendarLink = document.getElementById("calendarLink");
const designLink = document.getElementById("designLink");

const welcomeCard = document.querySelector(".welcome-card");
const tasksSection = document.getElementById("tasksSection");
const calendarSection = document.getElementById("calendarSection");
const monthTitle = document.getElementById("monthTitle");
const calendarDays = document.getElementById("calendarDays");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();
function showPage(page) {

    welcomeCard.style.display = "none";
    tasksSection.style.display = "none";
    calendarSection.style.display = "none";

    homeLink.classList.remove("active");
    tasksLink.classList.remove("active");
    calendarLink.classList.remove("active");
    designLink.classList.remove("active");

    if (page === "home") {
        welcomeCard.style.display = "block";
        tasksSection.style.display = "block";
        homeLink.classList.add("active");
    }

    if (page === "tasks") {
        tasksSection.style.display = "block";
        tasksLink.classList.add("active");
    }

    if (page === "calendar") {
        calendarSection.style.display = "block";
        calendarLink.classList.add("active");
    }
}
function renderCalendar() {

    const monthNames = [
        "Январь", "Февраль", "Март",
        "Апрель", "Май", "Июнь",
        "Июль", "Август", "Сентябрь",
        "Октябрь", "Ноябрь", "Декабрь"
    ];

    monthTitle.textContent = monthNames[currentMonth] + " " + currentYear;

    calendarDays.innerHTML = "";

    const firstDay = new Date(currentYear, currentMonth, 1);
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    let startDay = firstDay.getDay();

    startDay = (startDay + 6) % 7;

    for (let i = 0; i < startDay; i++) {
        const emptyDay = document.createElement("div");
        emptyDay.className = "calendar-empty";
        calendarDays.appendChild(emptyDay);
    }

    
    for (let day = 1; day <= daysInMonth; day++) {

        const dayElement = document.createElement("button");

        dayElement.className = "calendar-day";
        dayElement.textContent = day;

        // Проверяем, является ли дата сегодняшней
        const isToday =
            day === currentDate.getDate() &&
            currentMonth === currentDate.getMonth() &&
            currentYear === currentDate.getFullYear();

        // Выделяем сегодняшний день
        if (isToday) {
            dayElement.classList.add("today");
        }

        // Проверяем, есть ли задачи на этот день
        const hasTasks = tasks.some(function(task) {
            return task.date ===
                currentYear + "-" +
                String(currentMonth + 1).padStart(2, "0") + "-" +
                String(day).padStart(2, "0");
        });

        if (hasTasks) {
            dayElement.classList.add("has-task");
        }

        calendarDays.appendChild(dayElement);
    }
        
}

prevMonth.addEventListener("click", function() {

    currentMonth--;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    renderCalendar();
});


nextMonth.addEventListener("click", function() {

    currentMonth++;

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    renderCalendar();
});

homeLink.addEventListener("click", function(event) {
    event.preventDefault();
    showPage("home");
});

tasksLink.addEventListener("click", function(event) {
    event.preventDefault();
    showPage("tasks");
});

calendarLink.addEventListener("click", function(event) {
    event.preventDefault();
    showPage("calendar");
});
openForm.addEventListener("click", function() {
    taskToEdit = null;

    taskTitle.value = "";
    taskDescription.value = "";

    taskForm.style.display = "block";
});

cancelForm.addEventListener("click", function() {
    taskForm.style.display = "none";

    taskToEdit = null;

    taskTitle.value = "";
    taskDescription.value = "";
    taskDate.value = "";
});

cancelEdit.addEventListener("click", function() {
    editModal.style.display = "none";
    taskToEdit = null;
});

saveEdit.addEventListener("click", function() {
    const title = editTitle.value;
    const description = editDescription.value;

    if (title.trim() === "") {
        alert("Введите название задачи!");
        return;
    }

    taskToEdit.title = title;
    taskToEdit.description = description;

    saveTasks();
    renderTasks();

    editModal.style.display = "none";
    taskToEdit = null;
});

saveTask.addEventListener("click", function() {
    const title = taskTitle.value;
    const description = taskDescription.value;

    if (title.trim() === "") {
        alert("Введите название задачи!");
        return;
    }

    if (taskToEdit) {
    taskToEdit.title = title;
    taskToEdit.description = description;
    taskToEdit = null;
} else {
    const task = {
        title: title,
        description: description,
        date: taskDate.value,
        completed: false
    };

    tasks.push(task);
}

saveTasks();
renderTasks();
updateProgress();
updateMotivation();

    taskTitle.value = "";
    taskDescription.value = "";
    taskDate.value = "";

    taskForm.style.display = "none";
});
    
cancelDelete.addEventListener("click", function() {
    confirmModal.style.display = "none";
    taskToDelete = null;
});

confirmDelete.addEventListener("click", function() {
    if (taskToDelete) {
        const taskIndex = tasks.indexOf(taskToDelete);

        if (taskIndex !== -1) {
            tasks.splice(taskIndex, 1);
            saveTasks();
            renderTasks();
            updateProgress();
            updateMotivation();
        }
    }

    confirmModal.style.display = "none";
    taskToDelete = null;
});
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function savePhrase(phrase) {
    localStorage.setItem("lastPhrase", phrase);
}


function loadTasks() {
    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks) {
        try {
            const parsedTasks = JSON.parse(savedTasks);

            if (Array.isArray(parsedTasks)) {
                tasks = parsedTasks.filter(function(task) {
                    return task &&
                        typeof task === "object" &&
                        typeof task.title === "string";
                });

                tasks.forEach(function(task) {
                    if (typeof task.description !== "string") {
                        task.description = "";
                    }

                    if (typeof task.completed !== "boolean") {
                        task.completed = false;
                    }
                });

            } else {
                tasks = [];
            }

        } catch (error) {
            console.error("Ошибка загрузки задач:", error);
            tasks = [];
        }
    }
}

function loadPhrase() {
    const savedPhrase = localStorage.getItem("lastPhrase");

    if (savedPhrase) {
        lastPhrase = savedPhrase;
        motivationText.textContent = savedPhrase;
    }
}
document.addEventListener("click", function() {
        document.querySelectorAll(".task-menu").forEach(function(menu) {
            menu.classList.remove("show");
        });
    });

function displayTask(task) {
    
    const newTask = document.createElement("div");
    newTask.className = "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    const text = document.createElement("span");
    text.textContent = task.title;
    text.style.cursor = "pointer";

    const arrow = document.createElement("span");
    arrow.textContent = "";
    arrow.className = "task-arrow";

    const description = document.createElement("p");
    description.textContent = task.description;
    description.style.display = "none";

    const date = document.createElement("p");

    if (task.date) {
        const dateParts = task.date.split("-");
        date.textContent = "Дата выполнения: " +
            dateParts[2] + "." + dateParts[1] + "." + dateParts[0];
        date.className = "task-date";
    }
    text.addEventListener("click", function() {
    if (description.style.display === "none") {
        description.style.display = "block";
        arrow.style.transform = "rotate(180deg)";
    } else {
        description.style.display = "none";
        arrow.style.transform = "rotate(0deg)";
    }
});

    arrow.addEventListener("click", function() {
    if (description.style.display === "none") {
        description.style.display = "block";
        arrow.style.transform = "rotate(180deg)";
    } else {
        description.style.display = "none";
        arrow.style.transform = "rotate(0deg)";
    }
});
    
    if (task.completed) {
        text.style.textDecoration = "line-through";
    }

    checkbox.addEventListener("change", function() {
        task.completed = checkbox.checked;

        if (task.completed) {
            text.style.textDecoration = "line-through";
        } else {
            text.style.textDecoration = "none";
        }

        saveTasks();
        updateProgress();
        updateMotivation();
    });

    const taskContent = document.createElement("div");
    taskContent.className = "task-content";

    const taskHeader = document.createElement("div");
    taskHeader.className = "task-header";

    taskHeader.appendChild(text);
    taskHeader.appendChild(arrow);

    taskContent.appendChild(taskHeader);
    taskContent.appendChild(description);
    taskContent.appendChild(date);

    newTask.appendChild(checkbox);
    newTask.appendChild(taskContent);

    const menuWrapper = document.createElement("div");
menuWrapper.className = "menu-wrapper";

const menuButton = document.createElement("button");
menuButton.className = "menu-btn";
menuButton.textContent = "⋯";
menuButton.type = "button";

const menu = document.createElement("div");
menu.className = "task-menu";

const editOption = document.createElement("button");
editOption.textContent = "Редактировать";
editOption.type = "button";

const deleteOption = document.createElement("button");
deleteOption.textContent = "Удалить";
deleteOption.type = "button";

menuButton.addEventListener("click", function(event) {
    event.stopPropagation();

    document.querySelectorAll(".task-menu").forEach(function(item) {
        if (item !== menu) {
            item.classList.remove("show");
        }
    });

    menu.classList.toggle("show");
});

editOption.addEventListener("click", function() {
    taskToEdit = task;

    editTitle.value = task.title;
    editDescription.value = task.description;

    editModal.style.display = "flex";
    menu.classList.remove("show");
});

    deleteOption.addEventListener("click", function() {
        taskToDelete = task;
        confirmModal.style.display = "flex";
        menu.classList.remove("show");
    });

    menu.appendChild(editOption);
    menu.appendChild(deleteOption);

    menuWrapper.appendChild(menuButton);
    menuWrapper.appendChild(menu);

    newTask.appendChild(menuWrapper);
    tasksList.appendChild(newTask);
}
const motivationPhrases = [
    "Я верю в тебя! 💜",
    "У тебя всё получится!",
    "Не забывай хвалить себя даже за маленькие победы",
    "Не обязательно делать всё идеально. Главное — не забывать о себе",
    "Посмотри, сколько всего ты уже сделала!",
    "Даже один маленький шаг — это уже движение вперёд",
    "Ты можешь больше, чем думаешь",
    "Я горжусь твоими маленькими победами!",
    "Не обязательно делать всё идеально. Главное — двигаться вперёд",
    "Даже один маленький шаг — это успех"
];
const celebrationPhrases = [
    "Все запланированное сделано. Ты большая умничка!💜",
    "Надеюсь, ты гордишься собой так же, как этого заслуживаешь💜",
    "Ты справилась со всем, что задумала. Ты большая молодец!!!💜",
    "Сегодня ты можешь собой гордиться. Правда! 💜",
    "Все галочки на месте. Ты прекрасно справилась!💜",
    "Ещё один день, когда у тебя всё получилось! 💜"
];
let lastPhrase = "";
function getRandomPhrase(phrases) {
    let availablePhrases = phrases.filter(function(phrase) {
        return phrase !== lastPhrase;
    });

    const randomIndex = Math.floor(Math.random() * availablePhrases.length);

    const selectedPhrase = availablePhrases[randomIndex];

    lastPhrase = selectedPhrase;

    return selectedPhrase;
}

function updateProgress() {
    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(function(task) {
        return task.completed;
    }).length;

    progressCount.textContent = completedTasks + "/" + totalTasks;

    const percentage = totalTasks === 0
        ? 0
        : (completedTasks / totalTasks) * 100;

    progressFill.style.width = percentage + "%";
}
function updateMotivation() {
        if (tasks.length > 0 && tasks.every(function(task) {
            return task.completed;
        })) {
            motivationText.textContent = getRandomPhrase(celebrationPhrases);
        } else {
            motivationText.textContent = getRandomPhrase(motivationPhrases);
        }

        savePhrase(motivationText.textContent);
    }

function renderTasks() {
    tasksList.innerHTML = "";

    tasks.forEach(function(task) {
        displayTask(task);
    });
}
loadTasks();
renderTasks();
updateProgress();
loadPhrase();
renderCalendar();