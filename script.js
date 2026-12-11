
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
const selectedDateTitle = document.getElementById("selectedDateTitle");
const selectedDateTasks = document.getElementById("selectedDateTasks");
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
const upcomingSection = document.getElementById("upcomingSection");
const upcomingList = document.getElementById("upcomingList");
const tasksSection = document.getElementById("tasksSection");
const calendarSection = document.getElementById("calendarSection");
const monthTitle = document.getElementById("monthTitle");
const calendarDays = document.getElementById("calendarDays");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

const savedCalendarMonth = localStorage.getItem("calendarMonth");
const savedCalendarYear = localStorage.getItem("calendarYear");

if (savedCalendarMonth !== null && savedCalendarYear !== null) {
    currentMonth = Number(savedCalendarMonth);
    currentYear = Number(savedCalendarYear);
}

function showPage(page) {
    localStorage.setItem("lastPage", page);

    welcomeCard.style.display = "none";
    upcomingSection.style.display = "none";
    tasksSection.style.display = "none";
    calendarSection.style.display = "none";

    homeLink.classList.remove("active");
    tasksLink.classList.remove("active");
    calendarLink.classList.remove("active");
    designLink.classList.remove("active");

    if (page === "home") {
        welcomeCard.style.display = "block";
        upcomingSection.style.display = "block";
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


function showTasksForDate(date) {
    selectedDateTitle.textContent =
        "Задачи на " + date.split("-").reverse().join(".");

    selectedDateTasks.innerHTML = "";

    
const dayTasks = tasks.filter(function(task) {
    return task.date === date;
});

if (dayTasks.length === 0) {
    selectedDateTasks.innerHTML = `
        <div class="calendar-empty-state">
            <div class="calendar-cat">
                <img src="images/cat.png" alt="Спящий котик">
            </div>
            <h3>Здесь пока тихо 💜</h3>
            <p>На этот день пока нет задач. Здесь появятся твои планы и маленькие дела.</p>
        </div>
    `;
    return;
}


    dayTasks.forEach(function(task) {
        const taskElement = document.createElement("div");
        taskElement.className = "calendar-task-item";

        const title = document.createElement("span");
        title.textContent = task.title;

        const status = document.createElement("span");

        function updateCalendarStatus() {
            status.textContent = task.completed
                ? "Выполнено"
                : "В процессе";

            status.className = task.completed
                ? "calendar-task-completed"
                : "calendar-task-pending";
        }

        updateCalendarStatus();
        status.style.cursor = "pointer";

        status.addEventListener("click", function() {
            task.completed = !task.completed;

            updateCalendarStatus();

            saveTasks();
            renderTasks();
            updateProgress();
            updateMotivation();
            renderCalendar();
        });

        // Меню с троеточием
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

        taskElement.appendChild(title);
        taskElement.appendChild(status);
        taskElement.appendChild(menuWrapper);

        selectedDateTasks.appendChild(taskElement);
    });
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

        dayElement.addEventListener("click", function() {
            const selectedDate =
                currentYear + "-" +
                String(currentMonth + 1).padStart(2, "0") + "-" +
                String(day).padStart(2, "0");

            document.querySelectorAll(".calendar-day.selected").forEach(function(element) {
                element.classList.remove("selected");
            });

            dayElement.classList.add("selected");
            localStorage.setItem("selectedCalendarDate", selectedDate);
            showTasksForDate(selectedDate);
        });

        calendarDays.appendChild(dayElement);
    }
        
}

prevMonth.addEventListener("click", function() {

    currentMonth--;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    localStorage.setItem("calendarMonth", currentMonth);
    localStorage.setItem("calendarYear", currentYear);
    renderCalendar();
});


nextMonth.addEventListener("click", function() {

    currentMonth++;

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    localStorage.setItem("calendarMonth", currentMonth);
    localStorage.setItem("calendarYear", currentYear);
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

    const savedDate = localStorage.getItem("selectedCalendarDate");

    if (savedDate) {
        const parts = savedDate.split("-");

        currentYear = Number(parts[0]);
        currentMonth = Number(parts[1]) - 1;

        renderCalendar();
        showTasksForDate(savedDate);

        const selectedDay = Number(parts[2]);

        document.querySelectorAll(".calendar-day").forEach(function(dayElement) {
            if (Number(dayElement.textContent) === selectedDay) {
                dayElement.classList.add("selected");
            }
        });
    }
});
openForm.addEventListener("click", function() {
    taskToEdit = null;

    taskTitle.value = "";
    taskDescription.value = "";

    taskForm.style.display = "block";
    taskDate.value = "";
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

    const savedDate = localStorage.getItem("selectedCalendarDate");

    if (savedDate) {
        showTasksForDate(savedDate);
    }

    renderCalendar();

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

    const task = {
        title: title,
        description: description,
        date: taskDate.value,
        completed: false
    };

    tasks.push(task);

saveTasks();
renderTasks();
updateProgress();
updateMotivation();
renderCalendar();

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
            renderCalendar();
            const savedDate = localStorage.getItem("selectedCalendarDate");

            if (savedDate) {
                showTasksForDate(savedDate);
            }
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

    if (task.completed) {
        newTask.classList.add("completed");
    }
    // Блик следует за курсором
    newTask.addEventListener("pointermove", function(event) {
        if (event.pointerType !== "mouse") return;

        const rect = newTask.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        newTask.style.setProperty("--mouse-x", x + "px");
        newTask.style.setProperty("--mouse-y", y + "px");
    });

    // 3D-наклон карточки при движении мыши
    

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

function renderUpcomingTasks() {
    upcomingList.innerHTML = "";

    // Получаем сегодняшнюю дату в формате ГГГГ-ММ-ДД
    const today = new Date();

    const todayString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    // Выбираем только невыполненные задачи с датой
    const upcomingTasks = tasks
        .filter(function(task) {
            return !task.completed &&
                task.date &&
                task.date >= todayString;
        })
        .sort(function(a, b) {
            return a.date.localeCompare(b.date);
        });

    // Если ближайших задач нет
    if (upcomingTasks.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "upcoming-empty";
        emptyMessage.textContent =
            "Пока нет ближайших задач. Добавь задачу с датой 💜";

        upcomingList.appendChild(emptyMessage);
        return;
    }

    // Показываем максимум четыре задачи
    upcomingTasks.slice(0, 4).forEach(function(task) {
        const item = document.createElement("div");
        item.className = "upcoming-task-item";

        const title = document.createElement("span");
        title.className = "upcoming-task-title";
        title.textContent = task.title;

        const date = document.createElement("span");
        date.className = "upcoming-task-date";

        const parts = task.date.split("-");
        date.textContent = parts[2] + "." + parts[1] + "." + parts[0];

        item.appendChild(title);
        item.appendChild(date);

        upcomingList.appendChild(item);
    });

    // Показываем, сколько задач осталось
    const remaining = upcomingTasks.length - 4;

    if (remaining > 0) {
        const more = document.createElement("p");

        more.className = "upcoming-empty";
        more.textContent = "И ещё " + remaining + " задач в твоём списке";

        upcomingList.appendChild(more);
    }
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
    renderUpcomingTasks();
    tasksList.innerHTML = "";

    if (tasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-illustration">
                    <img src="images/cat.png" alt="Спящий котик">
                </div>
                <h3>Пока здесь пусто 💜</h3>
                <p>Все большие дела начинаются с маленького шага. Добавь свою первую задачу!</p>
                <button class="empty-state-btn" id="emptyAddTask">
                    + Добавить задачу
                </button>
            </div>
        `;

        document.getElementById("emptyAddTask")
            .addEventListener("click", function() {
                openForm.click();
            });

        return;
    }

    const sortedTasks = [...tasks].sort(function(a, b) {
        // Выполненные задачи отправляем вниз
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }

        // Задачи без даты отправляем после задач с датой
        if (!a.date && b.date) return 1;
        if (a.date && !b.date) return -1;

        // Если обе задачи без даты
        if (!a.date && !b.date) return 0;

        // Сортируем даты в формате ДД.ММ.ГГГГ
        const dateA = a.date.split(".").reverse().join("-");
        const dateB = b.date.split(".").reverse().join("-");

        return dateA.localeCompare(dateB);
    });

    sortedTasks.forEach(function(task, index) {
        displayTask(task);

        const taskElement = tasksList.lastElementChild;
        taskElement.style.animationDelay = (index * 0.08) + "s";
    });
}



loadTasks();
renderTasks();
updateProgress();
loadPhrase();
renderCalendar();

const savedPage = localStorage.getItem("lastPage") || "home";
showPage(savedPage);

if (savedPage === "calendar") {
    const savedDate = localStorage.getItem("selectedCalendarDate");

    if (savedDate) {
        const parts = savedDate.split("-");

        currentYear = Number(parts[0]);
        currentMonth = Number(parts[1]) - 1;

        renderCalendar();
        showTasksForDate(savedDate);

        const selectedDay = Number(parts[2]);

        document.querySelectorAll(".calendar-day").forEach(function(dayElement) {
            if (Number(dayElement.textContent) === selectedDay) {
                dayElement.classList.add("selected");
            }
        });
    }
}

// Подключение Lumi к Telegram Mini Apps
const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
}