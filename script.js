
const openForm = document.getElementById("openForm");
const taskForm = document.getElementById("taskForm");
const cancelForm = document.getElementById("cancelForm");
const taskCreateForm = document.getElementById("taskCreateForm");

const confirmModal = document.getElementById("confirmModal");
const cancelDelete = document.getElementById("cancelDelete");
const confirmDelete = document.getElementById("confirmDelete");

const progressCount = document.getElementById("progressCount");
const progressFill = document.getElementById("progressFill");
const motivationText = document.getElementById("motivationText");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const taskDateButton = document.getElementById("taskDateButton");

const tasksList = document.getElementById("tasksList");

const editModal = document.getElementById("editModal");
const taskEditForm = document.getElementById("taskEditForm");
const editTitle = document.getElementById("editTitle");
const editDescription = document.getElementById("editDescription");
const editDate = document.getElementById("editDate");
const editDateButton = document.getElementById("editDateButton");
const cancelEdit = document.getElementById("cancelEdit");

const datePickerModal = document.getElementById("datePickerModal");
const datePickerMonth = document.getElementById("datePickerMonth");
const datePickerDays = document.getElementById("datePickerDays");

const datePrevMonth = document.getElementById("datePrevMonth");
const dateNextMonth = document.getElementById("dateNextMonth");
const dateClearButton = document.getElementById("dateClearButton");
const dateTodayButton = document.getElementById("dateTodayButton");

const homeLink = document.getElementById("homeLink");
const tasksLink = document.getElementById("tasksLink");
const viewAllTasks = document.getElementById("viewAllTasks");
const calendarLink = document.getElementById("calendarLink");
const designLink = document.getElementById("designLink");

const taskFilterToggle = document.getElementById("taskFilterToggle");
const taskFilterMenu = document.getElementById("taskFilterMenu");
const taskFilterLabel = document.getElementById("taskFilterLabel");
const taskFilterOptions = document.querySelectorAll(".task-filter-option");

const welcomeCard = document.querySelector(".welcome-card");
const upcomingSection = document.getElementById("upcomingSection");
const upcomingList = document.getElementById("upcomingList");
const tasksSection = document.getElementById("tasksSection");
const calendarSection = document.getElementById("calendarSection");
const designSection = document.getElementById("designSection");

const selectedDateTitle = document.getElementById("selectedDateTitle");
const selectedDateTasks = document.getElementById("selectedDateTasks");

const monthTitle = document.getElementById("monthTitle");
const calendarDays = document.getElementById("calendarDays");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

const themeCards = document.querySelectorAll(".theme-card");

let tasks = [];
let taskToDeleteId = null;
let taskToEditId = null;
let currentTaskFilter = "all";

let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

let datePickerInput = null;
let datePickerButton = null;
let datePickerView = new Date();

let lastPhrase = "";

// Храним элементы, которые открывали модальные окна.
const modalOpeners = new Map();

const pickerMonthNames = [
    "Январь", "Февраль", "Март",
    "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь",
    "Октябрь", "Ноябрь", "Декабрь"
];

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

// Генерация уникального ID задачи
function generateTaskId() {
    let id;

    do {
        id = Date.now().toString(36) +
            Math.random().toString(36).slice(2, 9);
    } while (tasks.some(function(task) {
        return task.id === id;
    }));

    return id;
}

// Уведомления Lumi
function showToast(message) {
    const toast = document.createElement("div");

    toast.className = "lumi-toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(function() {
        toast.classList.add("show");
    }, 10);

    setTimeout(function() {
        toast.classList.remove("show");

        setTimeout(function() {
            toast.remove();
        }, 300);
    }, 2500);
}

// Универсальное открытие модального окна
function openModal(modal, opener) {
    if (!modal) return;

    const activeElement = opener || document.activeElement;

    modalOpeners.set(modal, activeElement);

    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");

    const focusableElement = modal.querySelector(
        "input:not([type='hidden']), textarea, button"
    );

    if (focusableElement) {
        focusableElement.focus();
    }
}

// Универсальное закрытие модального окна
function closeModal(modal) {
    if (!modal) return;

    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");

    const opener = modalOpeners.get(modal);

    modalOpeners.delete(modal);

    if (opener && opener.isConnected && !opener.disabled) {
        opener.focus();
    }
}

// Закрытие выпадающих меню
function closeDropdownMenus() {
    if (taskFilterMenu) {
        taskFilterMenu.classList.remove("show");
    }

    document.querySelectorAll(".task-menu.show").forEach(function(menu) {
        menu.classList.remove("show");
    });
}

// Закрытие окон клавишей Escape
document.addEventListener("keydown", function(event) {
    if (event.key !== "Escape") return;

    // Сначала закрываем календарь выбора даты.
    if (datePickerModal.getAttribute("aria-hidden") === "false") {
        closeDatePicker();
        return;
    }

    // Затем окно подтверждения удаления.
    if (confirmModal.getAttribute("aria-hidden") === "false") {
        closeModal(confirmModal);
        taskToDeleteId = null;
        return;
    }

    // Затем окно редактирования.
    if (editModal.getAttribute("aria-hidden") === "false") {
        closeModal(editModal);
        taskToEditId = null;
        return;
    }

    // Затем окно добавления.
    if (taskForm.getAttribute("aria-hidden") === "false") {
        resetCreateForm();
        closeModal(taskForm);
        return;
    }

    // Если модальных окон нет, закрываем выпадающие меню.
    closeDropdownMenus();
});

// Закрытие меню фильтра
taskFilterToggle.addEventListener("click", function(event) {
    event.stopPropagation();
    taskFilterMenu.classList.toggle("show");
});

// Выбор фильтра
taskFilterOptions.forEach(function(button) {
    button.addEventListener("click", function() {
        currentTaskFilter = button.dataset.filter;

        taskFilterLabel.textContent =
            currentTaskFilter === "all"
                ? "Все задачи"
                : button.textContent.trim();

        taskFilterOptions.forEach(function(option) {
            option.classList.remove("active");
        });

        button.classList.add("active");
        taskFilterMenu.classList.remove("show");

        renderTasks();
    });
});

// Закрытие меню фильтра при нажатии за его пределами
document.addEventListener("click", function(event) {
    if (
        !taskFilterMenu.contains(event.target) &&
        !taskFilterToggle.contains(event.target)
    ) {
        taskFilterMenu.classList.remove("show");
    }

    if (
        !(event.target instanceof Element) ||
        !event.target.closest(".menu-wrapper")
    ) {
        document.querySelectorAll(".task-menu").forEach(function(menu) {
            menu.classList.remove("show");
        });
    }
});

// Преобразование даты в формат ГГГГ-ММ-ДД
function dateToInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

// Преобразование даты в формат ДД.ММ.ГГГГ
function formatPickerDate(value) {
    if (!value) {
        return "Выбрать дату";
    }

    const parts = value.split("-");

    return parts[2] + "." + parts[1] + "." + parts[0];
}

// Обновление только текста кнопки выбора даты
function updateDateButton(input, button) {
    const label = button.querySelector(".date-picker-label");

    if (label) {
        label.textContent = formatPickerDate(input.value);
    }
}

// Открытие календаря
function openDatePicker(input, button) {
    datePickerInput = input;
    datePickerButton = button;

    let selectedDate;

    if (input.value) {
        const parts = input.value.split("-");

        selectedDate = new Date(
            Number(parts[0]),
            Number(parts[1]) - 1,
            Number(parts[2])
        );
    } else {
        selectedDate = new Date();
    }

    datePickerView = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        1
    );

    renderDatePicker();
    openModal(datePickerModal, button);
}

// Закрытие календаря выбора даты
function closeDatePicker() {
    closeModal(datePickerModal);

    datePickerInput = null;
    datePickerButton = null;
}

// Выбор даты
function selectPickerDate(date) {
    if (!datePickerInput || !datePickerButton) {
        return;
    }

    datePickerInput.value = dateToInputValue(date);

    updateDateButton(datePickerInput, datePickerButton);

    closeDatePicker();
}

// Отрисовка календаря выбора даты
function renderDatePicker() {
    datePickerDays.innerHTML = "";

    const year = datePickerView.getFullYear();
    const month = datePickerView.getMonth();

    datePickerMonth.textContent =
        pickerMonthNames[month] + " " + year;

    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const startDay = (firstDay.getDay() + 6) % 7;

    // Пустые ячейки перед первым числом
    for (let i = 0; i < startDay; i++) {
        const emptyDay = document.createElement("div");

        emptyDay.className = "date-picker-empty";

        datePickerDays.appendChild(emptyDay);
    }

    const today = dateToInputValue(new Date());

    for (let day = 1; day <= daysInMonth; day++) {
        const dayButton = document.createElement("button");

        dayButton.type = "button";
        dayButton.className = "date-picker-day";
        dayButton.textContent = day;

        const date = new Date(year, month, day);
        const dateValue = dateToInputValue(date);

        if (dateValue === today) {
            dayButton.classList.add("today");
        }

        if (
            datePickerInput &&
            datePickerInput.value === dateValue
        ) {
            dayButton.classList.add("selected");
        }

        dayButton.addEventListener("click", function() {
            selectPickerDate(date);
        });

        datePickerDays.appendChild(dayButton);
    }
}

// Переключение месяцев календаря выбора даты
datePrevMonth.addEventListener("click", function() {
    datePickerView.setMonth(datePickerView.getMonth() - 1);
    renderDatePicker();
});

dateNextMonth.addEventListener("click", function() {
    datePickerView.setMonth(datePickerView.getMonth() + 1);
    renderDatePicker();
});

// Выбор сегодняшней даты
dateTodayButton.addEventListener("click", function() {
    selectPickerDate(new Date());
});

// Очистка даты
dateClearButton.addEventListener("click", function() {
    if (datePickerInput && datePickerButton) {
        datePickerInput.value = "";
        updateDateButton(datePickerInput, datePickerButton);
    }

    closeDatePicker();
});

// Закрытие календаря при нажатии вне его области
datePickerModal.addEventListener("click", function(event) {
    if (event.target === datePickerModal) {
        closeDatePicker();
    }
});

// Открытие календаря из форм
taskDateButton.addEventListener("click", function() {
    openDatePicker(taskDate, taskDateButton);
});

editDateButton.addEventListener("click", function() {
    openDatePicker(editDate, editDateButton);
});

// Восстановление сохранённого месяца календаря
const savedCalendarMonth = localStorage.getItem("calendarMonth");
const savedCalendarYear = localStorage.getItem("calendarYear");

if (savedCalendarMonth !== null && savedCalendarYear !== null) {
    const month = Number(savedCalendarMonth);
    const year = Number(savedCalendarYear);

    if (
        Number.isInteger(month) &&
        month >= 0 &&
        month <= 11 &&
        Number.isInteger(year) &&
        year >= 1900 &&
        year <= 9999
    ) {
        currentMonth = month;
        currentYear = year;
    }
}

// Переключение страниц
function showPage(page) {
    localStorage.setItem("lastPage", page);

    welcomeCard.style.display = "none";
    upcomingSection.style.display = "none";
    tasksSection.style.display = "none";
    calendarSection.style.display = "none";
    designSection.style.display = "none";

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

    if (page === "design") {
        designSection.style.display = "block";
        designLink.classList.add("active");
    }
}

// Отображение задач выбранного дня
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

            saveTasks();
            renderTasks();
            updateProgress();
            updateMotivation();
            renderCalendar();
            showTasksForDate(date);
        });

        taskElement.appendChild(title);
        taskElement.appendChild(status);
        taskElement.appendChild(createTaskMenu(task));

        selectedDateTasks.appendChild(taskElement);
    });
}

// Отрисовка основного календаря
function renderCalendar() {
    currentDate = new Date();

    const monthNames = [
        "Январь", "Февраль", "Март",
        "Апрель", "Май", "Июнь",
        "Июль", "Август", "Сентябрь",
        "Октябрь", "Ноябрь", "Декабрь"
    ];

    monthTitle.textContent =
        monthNames[currentMonth] + " " + currentYear;

    calendarDays.innerHTML = "";

    const firstDay = new Date(currentYear, currentMonth, 1);
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const startDay = (firstDay.getDay() + 6) % 7;

    for (let i = 0; i < startDay; i++) {
        const emptyDay = document.createElement("div");

        emptyDay.className = "calendar-empty";
        calendarDays.appendChild(emptyDay);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement("button");

        dayElement.type = "button";
        dayElement.className = "calendar-day";
        dayElement.textContent = day;

        const dayDate =
            currentYear + "-" +
            String(currentMonth + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");

        dayElement.dataset.date = dayDate;

        const isToday =
            day === currentDate.getDate() &&
            currentMonth === currentDate.getMonth() &&
            currentYear === currentDate.getFullYear();

        if (isToday) {
            dayElement.classList.add("today");
        }

        const dayTasksCount = tasks.filter(function(task) {
            return task.date === dayDate;
        }).length;

        if (dayTasksCount > 0) {
            dayElement.classList.add("has-task");

            const taskCount = document.createElement("span");

            taskCount.className = "calendar-task-count";
            taskCount.textContent = dayTasksCount;

            dayElement.appendChild(taskCount);
        }

        dayElement.addEventListener("click", function() {
            document.querySelectorAll(".calendar-day.selected").forEach(function(element) {
                element.classList.remove("selected");
            });

            dayElement.classList.add("selected");

            localStorage.setItem("selectedCalendarDate", dayDate);

            showTasksForDate(dayDate);
        });

        calendarDays.appendChild(dayElement);
    }
}

// Переключение месяцев основного календаря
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

// Навигация
homeLink.addEventListener("click", function(event) {
    event.preventDefault();
    showPage("home");
});

tasksLink.addEventListener("click", function(event) {
    event.preventDefault();
    showPage("tasks");
});

viewAllTasks.addEventListener("click", function() {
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

        const selectedElement = document.querySelector(
            '.calendar-day[data-date="' + savedDate + '"]'
        );

        if (selectedElement) {
            selectedElement.classList.add("selected");
        }
    }
});

designLink.addEventListener("click", function(event) {
    event.preventDefault();
    showPage("design");
});

// Система тем Lumi
function applyTheme(theme) {
    const availableThemes = [
        "lavender",
        "pink",
        "green",
        "blue",
        "dark"
    ];

    if (!availableThemes.includes(theme)) {
        theme = "lavender";
    }

    if (theme === "lavender") {
        document.documentElement.removeAttribute("data-theme");
    } else {
        document.documentElement.dataset.theme = theme;
    }

    localStorage.setItem("lumiTheme", theme);

    themeCards.forEach(function(card) {
        card.classList.toggle(
            "active",
            card.dataset.themeChoice === theme
        );
    });
}

// Выбор темы
themeCards.forEach(function(card) {
    card.addEventListener("click", function() {
        applyTheme(card.dataset.themeChoice);
    });
});

// Восстановление сохранённой темы
const savedTheme = localStorage.getItem("lumiTheme") || "lavender";
applyTheme(savedTheme);

// Сброс формы добавления задачи
function resetCreateForm() {
    taskCreateForm.reset();

    taskDate.value = "";

    updateDateButton(taskDate, taskDateButton);

    taskToEditId = null;
}

// Открытие формы добавления задачи
openForm.addEventListener("click", function() {
    resetCreateForm();
    openModal(taskForm, openForm);
});

// Закрытие формы добавления при нажатии вне окна
taskForm.addEventListener("click", function(event) {
    if (event.target === taskForm) {
        resetCreateForm();
        closeModal(taskForm);
    }
});

// Отмена добавления
cancelForm.addEventListener("click", function() {
    resetCreateForm();
    closeModal(taskForm);
});

// Отмена редактирования
cancelEdit.addEventListener("click", function() {
    taskToEditId = null;
    closeModal(editModal);
});

// Закрытие редактирования при нажатии вне окна
editModal.addEventListener("click", function(event) {
    if (event.target === editModal) {
        taskToEditId = null;
        closeModal(editModal);
    }
});

// Сохранение новой задачи через submit
taskCreateForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value;

    if (title === "") {
        showToast("Введите название задачи!");
        taskTitle.focus();
        return;
    }

    const task = {
        id: generateTaskId(),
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

    resetCreateForm();
    closeModal(taskForm);

    showToast("Задача добавлена! 💜");
});

// Сохранение изменений через submit
taskEditForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = editTitle.value.trim();
    const description = editDescription.value;
    const date = editDate.value;

    if (title === "") {
        showToast("Введите название задачи!");
        editTitle.focus();
        return;
    }

    const task = tasks.find(function(item) {
        return item.id === taskToEditId;
    });

    if (!task) {
        showToast("Задача не найдена!");
        closeModal(editModal);
        taskToEditId = null;
        return;
    }

    task.title = title;
    task.description = description;
    task.date = date;

    saveTasks();
    renderTasks();
    updateProgress();
    updateMotivation();
    renderCalendar();

    const savedDate = localStorage.getItem("selectedCalendarDate");

    if (savedDate) {
        showTasksForDate(savedDate);
    }

    taskToEditId = null;
    closeModal(editModal);

    showToast("Изменения сохранены! 💜");
});

// Отмена удаления
cancelDelete.addEventListener("click", function() {
    closeModal(confirmModal);
    taskToDeleteId = null;
});

// Закрытие окна удаления при нажатии вне него
confirmModal.addEventListener("click", function(event) {
    if (event.target === confirmModal) {
        closeModal(confirmModal);
        taskToDeleteId = null;
    }
});

// Подтверждение удаления
confirmDelete.addEventListener("click", function() {
    if (taskToDeleteId !== null) {
        const taskIndex = tasks.findIndex(function(task) {
            return task.id === taskToDeleteId;
        });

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

    closeModal(confirmModal);
    taskToDeleteId = null;

    showToast("Задача удалена! 💜");
});

// Сохранение задач
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Сохранение мотивационной фразы
function savePhrase(phrase) {
    localStorage.setItem("lastPhrase", phrase);
}

// Загрузка задач
function loadTasks() {
    const savedTasks = localStorage.getItem("tasks");

    if (!savedTasks) {
        tasks = [];
        return;
    }

    try {
        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            tasks = [];
            return;
        }

        tasks = parsedTasks.filter(function(task) {
            return task &&
                typeof task === "object" &&
                typeof task.title === "string";
        });

        const usedIds = new Set();

        tasks.forEach(function(task) {
            if (
                typeof task.id !== "string" ||
                task.id.trim() === "" ||
                usedIds.has(task.id)
            ) {
                task.id = generateTaskId();

                while (usedIds.has(task.id)) {
                    task.id = generateTaskId();
                }
            }

            usedIds.add(task.id);

            if (typeof task.description !== "string") {
                task.description = "";
            }

            if (
                typeof task.date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(task.date)
            ) {
                task.date = "";
            }

            if (typeof task.completed !== "boolean") {
                task.completed = false;
            }
        });

        saveTasks();

    } catch (error) {
        console.error("Ошибка загрузки задач:", error);
        tasks = [];
    }
}

// Загрузка сохранённой мотивационной фразы
function loadPhrase() {
    const savedPhrase = localStorage.getItem("lastPhrase");

    if (savedPhrase) {
        lastPhrase = savedPhrase;
        motivationText.textContent = savedPhrase;
    }
}

// Создание меню действий для задачи
function createTaskMenu(task) {
    const menuWrapper = document.createElement("div");
    menuWrapper.className = "menu-wrapper";

    const menuButton = document.createElement("button");

    menuButton.className = "menu-btn";
    menuButton.textContent = "⋯";
    menuButton.type = "button";
    menuButton.setAttribute("aria-label", "Действия с задачей");

    const menu = document.createElement("div");
    menu.className = "task-menu";

    const editOption = document.createElement("button");

    editOption.textContent = "Редактировать";
    editOption.type = "button";

    const deleteOption = document.createElement("button");

    deleteOption.textContent = "Удалить";
    deleteOption.type = "button";

    // Открытие и закрытие меню
    menuButton.addEventListener("click", function(event) {
        event.stopPropagation();

        document.querySelectorAll(".task-menu").forEach(function(item) {
            if (item !== menu) {
                item.classList.remove("show");
            }
        });

        menu.classList.toggle("show");
    });

    // Редактирование задачи
    editOption.addEventListener("click", function() {
        taskToEditId = task.id;

        editTitle.value = task.title;
        editDescription.value = task.description;
        editDate.value = task.date || "";

        updateDateButton(editDate, editDateButton);

        menu.classList.remove("show");

        openModal(editModal, menuButton);
    });

    // Удаление задачи
    deleteOption.addEventListener("click", function() {
        taskToDeleteId = task.id;

        menu.classList.remove("show");

        openModal(confirmModal, menuButton);
    });

    menu.appendChild(editOption);
    menu.appendChild(deleteOption);

    menuWrapper.appendChild(menuButton);
    menuWrapper.appendChild(menu);

    return menuWrapper;
}

// Отображение отдельной задачи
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

    // Раскрытие описания
    function toggleDescription() {
        if (description.style.display === "none") {
            description.style.display = "block";
            arrow.style.transform = "rotate(180deg)";
        } else {
            description.style.display = "none";
            arrow.style.transform = "rotate(0deg)";
        }
    }

    text.addEventListener("click", toggleDescription);
    arrow.addEventListener("click", toggleDescription);

    if (task.completed) {
        text.style.textDecoration = "line-through";
    }

    // Изменение статуса задачи
    checkbox.addEventListener("change", function() {
        task.completed = checkbox.checked;

        saveTasks();
        updateProgress();
        updateMotivation();
        renderTasks();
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
    newTask.appendChild(createTaskMenu(task));

    tasksList.appendChild(newTask);
}

// Получение случайной мотивационной фразы
function getRandomPhrase(phrases) {
    if (!phrases || phrases.length === 0) {
        return "Ты справишься! 💜";
    }

    let availablePhrases = phrases.filter(function(phrase) {
        return phrase !== lastPhrase;
    });

    if (availablePhrases.length === 0) {
        availablePhrases = phrases;
    }

    const randomIndex = Math.floor(
        Math.random() * availablePhrases.length
    );

    const selectedPhrase = availablePhrases[randomIndex];

    lastPhrase = selectedPhrase;

    return selectedPhrase;
}

// Обновление прогресса
function updateProgress() {
    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(function(task) {
        return task.completed;
    }).length;

    progressCount.textContent =
        completedTasks + "/" + totalTasks;

    const percentage = totalTasks === 0
        ? 0
        : (completedTasks / totalTasks) * 100;

    progressFill.style.width = percentage + "%";
}

// Отображение ближайших задач
function renderUpcomingTasks() {
    upcomingList.innerHTML = "";

    const today = new Date();
    const todayString = dateToInputValue(today);

    const upcomingTasks = tasks
        .filter(function(task) {
            return !task.completed &&
                task.date &&
                task.date >= todayString;
        })
        .sort(function(a, b) {
            return a.date.localeCompare(b.date);
        });

    if (upcomingTasks.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "upcoming-empty";
        emptyMessage.textContent =
            "Пока нет ближайших задач. Добавь задачу с датой 💜";

        upcomingList.appendChild(emptyMessage);
        return;
    }

    upcomingTasks.slice(0, 4).forEach(function(task) {
        const item = document.createElement("div");

        item.className = "upcoming-task-item";

        const title = document.createElement("span");

        title.className = "upcoming-task-title";
        title.textContent = task.title;

        const date = document.createElement("span");

        date.className = "upcoming-task-date";

        const parts = task.date.split("-");

        date.textContent =
            parts[2] + "." + parts[1] + "." + parts[0];

        item.appendChild(title);
        item.appendChild(date);

        upcomingList.appendChild(item);
    });

    const remaining = upcomingTasks.length - 4;

    if (remaining > 0) {
        const more = document.createElement("p");

        more.className = "upcoming-empty";
        more.textContent =
            "И ещё " + remaining + " задач в твоём списке";

        upcomingList.appendChild(more);
    }
}

// Обновление мотивации
function updateMotivation() {
    if (
        tasks.length > 0 &&
        tasks.every(function(task) {
            return task.completed;
        })
    ) {
        motivationText.textContent =
            getRandomPhrase(celebrationPhrases);
    } else {
        motivationText.textContent =
            getRandomPhrase(motivationPhrases);
    }

    savePhrase(motivationText.textContent);
}

// Отрисовка списка задач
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
                <button class="empty-state-btn" id="emptyAddTask" type="button">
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

    let filteredTasks = tasks;

    if (currentTaskFilter === "active") {
        filteredTasks = tasks.filter(function(task) {
            return !task.completed;
        });
    }

    if (currentTaskFilter === "completed") {
        filteredTasks = tasks.filter(function(task) {
            return task.completed;
        });
    }

    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("div");

        emptyMessage.className = "filter-empty-state";

        if (currentTaskFilter === "active") {
            emptyMessage.textContent = "Все задачи выполнены! 💜";
        } else {
            emptyMessage.textContent =
                "Здесь пока нет выполненных задач.";
        }

        tasksList.appendChild(emptyMessage);
        return;
    }

    const sortedTasks = [...filteredTasks].sort(function(a, b) {
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }

        if (!a.date && b.date) return 1;
        if (a.date && !b.date) return -1;

        if (!a.date && !b.date) return 0;

        return a.date.localeCompare(b.date);
    });

    sortedTasks.forEach(function(task, index) {
        displayTask(task);

        const taskElement = tasksList.lastElementChild;

        taskElement.style.animationDelay =
            (index * 0.08) + "s";
    });
}

// Начальная загрузка Lumi
loadTasks();

renderTasks();
updateProgress();
loadPhrase();
renderCalendar();

const savedPage = localStorage.getItem("lastPage") || "home";

showPage(savedPage);

// Восстановление выбранной даты календаря
if (savedPage === "calendar") {
    const savedDate = localStorage.getItem("selectedCalendarDate");

    if (savedDate) {
        const parts = savedDate.split("-");

        currentYear = Number(parts[0]);
        currentMonth = Number(parts[1]) - 1;

        renderCalendar();
        showTasksForDate(savedDate);

        const selectedElement = document.querySelector(
            '.calendar-day[data-date="' + savedDate + '"]'
        );

        if (selectedElement) {
            selectedElement.classList.add("selected");
        }
    }
}

// Подключение Lumi к Telegram Mini Apps
const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
}
