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

const tg = window.Telegram?.WebApp;

let tasks = [];
let taskToDeleteId = null;
let taskToEditId = null;
let currentTaskFilter = "all";
let currentPage = "home";

let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

let datePickerInput = null;
let datePickerButton = null;
let datePickerView = new Date();

let lastPhrase = "";

const modalOpeners = new Map();

const pickerMonthNames = [
    "Январь", "Февраль", "Март",
    "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь",
    "Октябрь", "Ноябрь", "Декабрь"
];

const motivationPhrases = [
    "Я верю в тебя! ",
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
    "Все запланированное сделано. Ты большая умничка!",
    "Надеюсь, ты гордишься собой так же, как этого заслуживаешь",
    "Ты справилась со всем, что задумала. Ты большая молодец!!!",
    "Сегодня ты можешь собой гордиться. Правда! ",
    "Все галочки на месте. Ты прекрасно справилась!",
    "Ещё один день, когда у тебя всё получилось! "
];

// Haptic-отклик Telegram Mini App
function hapticImpact(style = "light") {
    tg?.HapticFeedback?.impactOccurred?.(style);
}

function hapticNotify(type = "success") {
    tg?.HapticFeedback?.notificationOccurred?.(type);
}

// Склонение слова "задача"
function pluralizeTasks(count) {
    const mod100 = count % 100;
    if (mod100 >= 11 && mod100 <= 14) return "задач";
    const mod10 = count % 10;
    if (mod10 === 1) return "задача";
    if (mod10 >= 2 && mod10 <= 4) return "задачи";
    return "задач";
}

// Генерация уникального ID задачи
function generateTaskId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        const uuid = crypto.randomUUID();
        if (!tasks.some((task) => task.id === uuid)) {
            return uuid;
        }
    }

    let id;
    do {
        id = Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    } while (tasks.some((task) => task.id === id));

    return id;
}

// Уведомления Lumi
function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "lumi-toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("show"), 10);

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// Проверка открытых модальных окон
function getOpenModal() {
    if (datePickerModal?.getAttribute("aria-hidden") === "false") return datePickerModal;
    if (confirmModal?.getAttribute("aria-hidden") === "false") return confirmModal;
    if (editModal?.getAttribute("aria-hidden") === "false") return editModal;
    if (taskForm?.getAttribute("aria-hidden") === "false") return taskForm;
    return null;
}

// Синхронизация Telegram BackButton
function syncBackButton() {
    const backButton = tg?.BackButton;
    if (!backButton) return;

    const hasModal = Boolean(getOpenModal());
    if (hasModal || currentPage !== "home") {
        backButton.show();
    } else {
        backButton.hide();
    }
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
    focusableElement?.focus();

    syncBackButton();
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

    syncBackButton();
}

// Закрытие выпадающих меню
function closeDropdownMenus() {
    taskFilterMenu?.classList.remove("show");
    taskFilterToggle?.setAttribute("aria-expanded", "false");

    document.querySelectorAll(".task-menu.show").forEach((menu) => {
        menu.classList.remove("show");
    });
}

// Закрытие верхнего модального окна (для Esc и BackButton)
function closeTopModal() {
    const openModalEl = getOpenModal();
    if (!openModalEl) return false;

    if (openModalEl === datePickerModal) {
        closeDatePicker();
    } else if (openModalEl === confirmModal) {
        closeModal(confirmModal);
        taskToDeleteId = null;
    } else if (openModalEl === editModal) {
        closeModal(editModal);
        taskToEditId = null;
    } else if (openModalEl === taskForm) {
        resetCreateForm();
        closeModal(taskForm);
    }
    return true;
}

// Закрытие окон клавишей Escape
document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!closeTopModal()) {
        closeDropdownMenus();
    }
});

// Фильтр задач
taskFilterToggle?.addEventListener("click", (event) => {
    event.stopPropagation();

    const isOpen = taskFilterMenu?.classList.toggle("show");
    taskFilterToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

taskFilterOptions.forEach((button) => {
    button.addEventListener("click", () => {
        currentTaskFilter = button.dataset.filter;
        taskFilterLabel.textContent =
            currentTaskFilter === "all" ? "Все задачи" : button.textContent.trim();

        taskFilterOptions.forEach((option) => option.classList.remove("active"));
        button.classList.add("active");
        taskFilterMenu?.classList.remove("show");
    taskFilterToggle?.setAttribute("aria-expanded", "false");

        hapticImpact("selection");
        renderTasks();
    });
});

// Закрытие меню при клике вне них
document.addEventListener("click", (event) => {
    if (
        taskFilterMenu &&
        taskFilterToggle &&
        !taskFilterMenu.contains(event.target) &&
        !taskFilterToggle.contains(event.target)
    ) {
        taskFilterMenu.classList.remove("show");
        taskFilterToggle.setAttribute("aria-expanded", "false");
    }

    if (!(event.target instanceof Element) || !event.target.closest(".menu-wrapper")) {
        document.querySelectorAll(".task-menu").forEach((menu) => {
            menu.classList.remove("show");
        });
    }
});

// Форматирование дат
function dateToInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Проверка существования даты в календаре
function isValidDateValue(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);

    if (year < 1000 || year > 9999) {
        return false;
    }

    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
}

function formatPickerDate(value) {
    if (!value) return "Выбрать дату";
    const parts = value.split("-");
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function updateDateButton(input, button) {
    const label = button?.querySelector(".date-picker-label");
    if (label) {
        label.textContent = formatPickerDate(input.value);
    }
}

// Календарь выбора даты
function openDatePicker(input, button) {
    datePickerInput = input;
    datePickerButton = button;

    let selectedDate;
    if (input.value) {
        const [y, m, d] = input.value.split("-").map(Number);
        selectedDate = new Date(y, m - 1, d);
    } else {
        selectedDate = new Date();
    }

    datePickerView = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    renderDatePicker();
    openModal(datePickerModal, button);
}

function closeDatePicker() {
    closeModal(datePickerModal);
    datePickerInput = null;
    datePickerButton = null;
}

function selectPickerDate(date) {
    if (!datePickerInput || !datePickerButton) return;
    datePickerInput.value = dateToInputValue(date);
    updateDateButton(datePickerInput, datePickerButton);
    hapticImpact("light");
    closeDatePicker();
}

function renderDatePicker() {
    datePickerDays.innerHTML = "";

    const year = datePickerView.getFullYear();
    const month = datePickerView.getMonth();
    datePickerMonth.textContent = `${pickerMonthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDay = (firstDay.getDay() + 6) % 7;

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

        if (dateValue === today) dayButton.classList.add("today");
        if (datePickerInput && datePickerInput.value === dateValue) {
            dayButton.classList.add("selected");
        }

        dayButton.addEventListener("click", () => selectPickerDate(date));
        datePickerDays.appendChild(dayButton);
    }
}

datePrevMonth?.addEventListener("click", () => {
    datePickerView.setMonth(datePickerView.getMonth() - 1);
    renderDatePicker();
});

dateNextMonth?.addEventListener("click", () => {
    datePickerView.setMonth(datePickerView.getMonth() + 1);
    renderDatePicker();
});

dateTodayButton?.addEventListener("click", () => selectPickerDate(new Date()));

dateClearButton?.addEventListener("click", () => {
    if (datePickerInput && datePickerButton) {
        datePickerInput.value = "";
        updateDateButton(datePickerInput, datePickerButton);
    }
    closeDatePicker();
});

datePickerModal?.addEventListener("click", (event) => {
    if (event.target === datePickerModal) closeDatePicker();
});

taskDateButton?.addEventListener("click", () => openDatePicker(taskDate, taskDateButton));
editDateButton?.addEventListener("click", () => openDatePicker(editDate, editDateButton));

// Восстановление месяца календаря
const savedCalendarMonth = localStorage.getItem("calendarMonth");
const savedCalendarYear = localStorage.getItem("calendarYear");

if (savedCalendarMonth !== null && savedCalendarYear !== null) {
    const month = Number(savedCalendarMonth);
    const year = Number(savedCalendarYear);
    if (Number.isInteger(month) && month >= 0 && month <= 11 && Number.isInteger(year) && year >= 1900 && year <= 9999) {
        currentMonth = month;
        currentYear = year;
    }
}

// Навигация
function showPage(page) {
    const allowed = ["home", "tasks", "calendar", "design"];
    currentPage = allowed.includes(page) ? page : "home";
    localStorage.setItem("lastPage", currentPage);

    welcomeCard.style.display = "none";
    upcomingSection.style.display = "none";
    tasksSection.style.display = "none";
    calendarSection.style.display = "none";
    designSection.style.display = "none";

    homeLink.classList.remove("active");
    tasksLink.classList.remove("active");
    calendarLink.classList.remove("active");
    designLink.classList.remove("active");

    if (currentPage === "home") {
        welcomeCard.style.display = "block";
        upcomingSection.style.display = "block";
        homeLink.classList.add("active");
    } else if (currentPage === "tasks") {
        tasksSection.style.display = "block";
        tasksLink.classList.add("active");
    } else if (currentPage === "calendar") {
        calendarSection.style.display = "block";
        calendarLink.classList.add("active");
    } else if (currentPage === "design") {
        designSection.style.display = "block";
        designLink.classList.add("active");
    }

    syncBackButton();
}

// Обновление списка задач выбранного дня
function refreshSelectedDateTasks() {
    const savedDate = localStorage.getItem("selectedCalendarDate");

    if (savedDate && isValidDateValue(savedDate)) {
        showTasksForDate(savedDate);

        document
            .querySelector(`.calendar-day[data-date="${savedDate}"]`)
            ?.classList.add("selected");
    }
}
function renderCalendar() {
    currentDate = new Date();
    monthTitle.textContent = `${pickerMonthNames[currentMonth]} ${currentYear}`;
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

        const dayDate = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        dayElement.dataset.date = dayDate;

        if (
            day === currentDate.getDate() &&
            currentMonth === currentDate.getMonth() &&
            currentYear === currentDate.getFullYear()
        ) {
            dayElement.classList.add("today");
        }

        const dayTasksCount = tasks.filter((task) => task.date === dayDate).length;
        if (dayTasksCount > 0) {
            dayElement.classList.add("has-task");
            const taskCount = document.createElement("span");
            taskCount.className = "calendar-task-count";
            taskCount.textContent = dayTasksCount;
            dayElement.appendChild(taskCount);
        }

        dayElement.addEventListener("click", () => {
            document.querySelectorAll(".calendar-day.selected").forEach((el) => el.classList.remove("selected"));
            dayElement.classList.add("selected");
            localStorage.setItem("selectedCalendarDate", dayDate);
            hapticImpact("light");
            showTasksForDate(dayDate);
        });

        calendarDays.appendChild(dayElement);
    }
}


// Отображение задач выбранного дня

 // Отображение задач выбранного дня
function showTasksForDate(dateValue) {
    if (!selectedDateTasks || !selectedDateTitle) return;

    if (!isValidDateValue(dateValue)) {
        selectedDateTitle.textContent = "Задачи на выбранный день";
        selectedDateTasks.innerHTML = "<p>Выбери дату в календаре</p>";
        return;
    }

    const [year, month, day] = dateValue.split("-");
    selectedDateTitle.textContent = `Задачи на ${day}.${month}.${year}`;

    const dayTasks = tasks.filter((task) => task.date === dateValue);

    selectedDateTasks.innerHTML = "";

    if (dayTasks.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "На этот день задач пока нет ";
        selectedDateTasks.appendChild(emptyMessage);
        return;
    }

    dayTasks.forEach((task) => {
        const item = document.createElement("div");
        item.className = "calendar-task-item";

        const title = document.createElement("span");
        title.className = "calendar-task-title";
        title.textContent = task.title;

        const status = document.createElement("button");
        status.type = "button";

        // Обновление внешнего вида статуса
        function updateStatus() {
            status.textContent = task.completed
                ? "✓ Выполнено"
                : "○ В процессе";

            status.className = task.completed
                ? "calendar-task-completed"
                : "calendar-task-pending";

            status.setAttribute(
                "aria-label",
                task.completed
                    ? `Отметить задачу «${task.title}» как невыполненную`
                    : `Отметить задачу «${task.title}» как выполненную`
            );

            title.classList.toggle("completed", task.completed);
        }

        updateStatus();

        status.addEventListener("click", () => {
            task.completed = !task.completed;

            saveTasks();
            updateProgress();
            updateMotivation();
            renderTasks();
            renderCalendar();
            showTasksForDate(dateValue);

            document
                .querySelector(`.calendar-day[data-date="${dateValue}"]`)
                ?.classList.add("selected");

            hapticImpact("light");
        });

        item.appendChild(title);
        item.appendChild(status);
        selectedDateTasks.appendChild(item);
    });
}


prevMonth?.addEventListener("click", () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    localStorage.setItem("calendarMonth", currentMonth);
    localStorage.setItem("calendarYear", currentYear);
    renderCalendar();
});

nextMonth?.addEventListener("click", () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    localStorage.setItem("calendarMonth", currentMonth);
    localStorage.setItem("calendarYear", currentYear);
    renderCalendar();
});

homeLink?.addEventListener("click", (e) => { e.preventDefault(); showPage("home"); });
tasksLink?.addEventListener("click", (e) => { e.preventDefault(); showPage("tasks"); });
viewAllTasks?.addEventListener("click", () => showPage("tasks"));
designLink?.addEventListener("click", (e) => { e.preventDefault(); showPage("design"); });

calendarLink?.addEventListener("click", (e) => {
    e.preventDefault();
    showPage("calendar");

    const savedDate = localStorage.getItem("selectedCalendarDate");

    if (savedDate && isValidDateValue(savedDate)) {
        const [y, m] = savedDate.split("-").map(Number);

        currentYear = y;
        currentMonth = m - 1;

        renderCalendar();
        showTasksForDate(savedDate);

        document
            .querySelector(`.calendar-day[data-date="${savedDate}"]`)
            ?.classList.add("selected");
    }
});

// Темы
function applyTheme(theme, persist = true) {
    const availableThemes = ["lavender", "pink", "green", "blue", "dark"];
    const resolvedTheme = availableThemes.includes(theme) ? theme : "lavender";

    if (resolvedTheme === "lavender") {
        document.documentElement.removeAttribute("data-theme");
    } else {
        document.documentElement.dataset.theme = resolvedTheme;
    }

    if (persist) {
        localStorage.setItem("lumiTheme", resolvedTheme);
        cloudSet("lumiTheme", resolvedTheme);
    }

    themeCards.forEach((card) => {
        card.classList.toggle("active", card.dataset.themeChoice === resolvedTheme);
    });
}

themeCards.forEach((card) => {
    card.addEventListener("click", () => {
        applyTheme(card.dataset.themeChoice, true);
        hapticImpact("light");
    });
});

// Формы
function resetCreateForm() {
    taskCreateForm.reset();
    taskDate.value = "";
    updateDateButton(taskDate, taskDateButton);
    taskToEditId = null;
}

openForm?.addEventListener("click", () => {
    resetCreateForm();
    openModal(taskForm, openForm);
});

taskForm?.addEventListener("click", (e) => {
    if (e.target === taskForm) {
        resetCreateForm();
        closeModal(taskForm);
    }
});

cancelForm?.addEventListener("click", () => {
    resetCreateForm();
    closeModal(taskForm);
});

cancelEdit?.addEventListener("click", () => {
    taskToEditId = null;
    closeModal(editModal);
});

editModal?.addEventListener("click", (e) => {
    if (e.target === editModal) {
        taskToEditId = null;
        closeModal(editModal);
    }
});

taskCreateForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = taskTitle.value.trim();
    if (!title) {
        hapticNotify("error");
        showToast("Введите название задачи!");
        taskTitle.focus();
        return;
    }

    tasks.push({
        id: generateTaskId(),
        title,
        description: taskDescription.value,
        date: taskDate.value,
        completed: false
    });

    saveTasks();
    renderTasks();
    updateProgress();
    updateMotivation();
    renderCalendar();
    resetCreateForm();
    closeModal(taskForm);
    hapticNotify("success");
    showToast("Задача добавлена! ");
});

taskEditForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = editTitle.value.trim();
    if (!title) {
        hapticNotify("error");
        showToast("Введите название задачи!");
        editTitle.focus();
        return;
    }

    const task = tasks.find((item) => item.id === taskToEditId);
    if (!task) {
        closeModal(editModal);
        taskToEditId = null;
        return;
    }

    task.title = title;
    task.description = editDescription.value;
    task.date = editDate.value;

    saveTasks();
    renderTasks();
    updateProgress();
    updateMotivation();
    renderCalendar();

    const savedDate = localStorage.getItem("selectedCalendarDate");
    if (savedDate) showTasksForDate(savedDate);

    taskToEditId = null;
    closeModal(editModal);
    hapticNotify("success");
    showToast("Изменения сохранены! ");
});

cancelDelete?.addEventListener("click", () => {
    closeModal(confirmModal);
    taskToDeleteId = null;
});

confirmModal?.addEventListener("click", (e) => {
    if (e.target === confirmModal) {
        closeModal(confirmModal);
        taskToDeleteId = null;
    }
});

confirmDelete?.addEventListener("click", () => {
    if (taskToDeleteId !== null) {
        const idx = tasks.findIndex((t) => t.id === taskToDeleteId);
        if (idx !== -1) {
            tasks.splice(idx, 1);
            saveTasks();
            renderTasks();
            updateProgress();
            updateMotivation();
            renderCalendar();

            const savedDate = localStorage.getItem("selectedCalendarDate");
            if (savedDate) showTasksForDate(savedDate);
        }
    }

    closeModal(confirmModal);
    taskToDeleteId = null;
    hapticNotify("warning");
    showToast("Задача удалена! ");
});

// Хранилище: localStorage + CloudStorage fallback
function cloudSet(key, value) {
    const cloud = tg?.CloudStorage;
    if (!cloud?.setItem) return;
    try {
        cloud.setItem(key, String(value).slice(0, 4096), () => {});
    } catch (_) {}
}

function saveTasks() {
    const serialized = JSON.stringify(tasks);
    localStorage.setItem("tasks", serialized);
    if (serialized.length <= 4096) {
        cloudSet("lumiTasks", serialized);
    }
}

function savePhrase(phrase) {
    localStorage.setItem("lastPhrase", phrase);
}

function normalizeTasks(parsedTasks) {
    if (!Array.isArray(parsedTasks)) return [];

    const valid = parsedTasks.filter(
        (task) => task && typeof task === "object" && typeof task.title === "string"
    );
    const usedIds = new Set();

    valid.forEach((task) => {
        if (typeof task.id !== "string" || !task.id.trim() || usedIds.has(task.id)) {
            task.id = generateTaskId();
            while (usedIds.has(task.id)) task.id = generateTaskId();
        }
        usedIds.add(task.id);

        if (typeof task.description !== "string") task.description = "";
        if (
            typeof task.date !== "string" ||
            (task.date !== "" && !isValidDateValue(task.date))
        ) {
            task.date = "";
        }
        if (typeof task.completed !== "boolean") task.completed = false;
    });

    return valid;
}

function loadTasks() {
    const savedTasks = localStorage.getItem("tasks");
    if (!savedTasks) {
        tasks = [];
        return;
    }

    try {
        tasks = normalizeTasks(JSON.parse(savedTasks));
        saveTasks();
    } catch (error) {
        console.error("Ошибка загрузки задач:", error);
        tasks = [];
    }
}

function loadPhrase() {
    const savedPhrase = localStorage.getItem("lastPhrase");
    if (savedPhrase) {
        lastPhrase = savedPhrase;
        motivationText.textContent = savedPhrase;
    }
}

// Меню задачи и рендер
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

    menuButton.addEventListener("click", (event) => {
        event.stopPropagation();
        document.querySelectorAll(".task-menu").forEach((item) => {
            if (item !== menu) item.classList.remove("show");
        });
        menu.classList.toggle("show");
    });

    editOption.addEventListener("click", () => {
        taskToEditId = task.id;
        editTitle.value = task.title;
        editDescription.value = task.description;
        editDate.value = task.date || "";
        updateDateButton(editDate, editDateButton);
        menu.classList.remove("show");
        openModal(editModal, menuButton);
    });

    deleteOption.addEventListener("click", () => {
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


function displayTask(task) {
    const newTask = document.createElement("div");
    newTask.className = "task-item";
    if (task.completed) newTask.classList.add("completed");

    newTask.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const rect = newTask.getBoundingClientRect();
        newTask.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        newTask.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
    });

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    const text = document.createElement("span");
    text.textContent = task.title;

    const hasDescription =
        typeof task.description === "string" &&
        task.description.trim().length > 0;

    const taskContent = document.createElement("div");
    taskContent.className = "task-content";

    const taskHeader = document.createElement("div");
    taskHeader.className = "task-header";

    taskHeader.appendChild(text);

    if (hasDescription) {
        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.className = "task-description-toggle";
        toggleButton.setAttribute("aria-expanded", "false");
        toggleButton.setAttribute(
            "aria-label",
            `Показать описание задачи «${task.title}»`
        );

        const arrow = document.createElement("span");
        arrow.className = "task-arrow";
        arrow.setAttribute("aria-hidden", "true");

        const description = document.createElement("p");
        description.textContent = task.description;
        description.style.display = "none";

        toggleButton.appendChild(arrow);

        function toggleDescription() {
            const isExpanded =
                toggleButton.getAttribute("aria-expanded") === "true";

            description.style.display = isExpanded ? "none" : "block";

            toggleButton.setAttribute("aria-expanded", String(!isExpanded));
            toggleButton.setAttribute(
                "aria-label",
                `${isExpanded ? "Показать" : "Скрыть"} описание задачи «${task.title}»`
            );

            arrow.style.transform = isExpanded
                ? "rotate(0deg)"
                : "rotate(180deg)";
        }

        toggleButton.addEventListener("click", toggleDescription);

        taskHeader.appendChild(toggleButton);
        taskContent.appendChild(description);
    }

    if (task.completed) {
        text.style.textDecoration = "line-through";
    }

    checkbox.addEventListener("change", () => {
        task.completed = checkbox.checked;

        hapticImpact("light");

        saveTasks();
        updateProgress();
        updateMotivation();
        renderTasks();
        renderCalendar();
        refreshSelectedDateTasks();
    });

    const date = document.createElement("p");

    if (task.date) {
        const [y, m, d] = task.date.split("-");
        date.textContent = `Дата выполнения: ${d}.${m}.${y}`;
        date.className = "task-date";
    }

    taskContent.insertBefore(taskHeader, taskContent.firstChild);
    taskContent.appendChild(date);

    newTask.appendChild(checkbox);
    newTask.appendChild(taskContent);
    newTask.appendChild(createTaskMenu(task));

    tasksList.appendChild(newTask);
}


function getRandomPhrase(phrases) {
    if (!phrases || phrases.length === 0) return "Ты справишься! ";
    let available = phrases.filter((phrase) => phrase !== lastPhrase);
    if (available.length === 0) available = phrases;
    const selected = available[Math.floor(Math.random() * available.length)];
    lastPhrase = selected;
    return selected;
}


function updateProgress() {
    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const percentage = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    progressCount.textContent = completedTasks + "/" + totalTasks;

    progressFill.style.setProperty("--progress", percentage + "%");

    progressFill.setAttribute("aria-valuenow", percentage);

    document.getElementById("progressPercentage").textContent =
        percentage + "%";
    const progressTitle = document.querySelector(".progress-info h4");
    const progressDescription = document.querySelector(".progress-info p");

    if (totalTasks === 0) {
        progressTitle.textContent = "Начнём? ✨";
        progressDescription.textContent = "Твои маленькие шаги начинаются здесь.";
    } else if (percentage === 100) {
        progressTitle.textContent = "Всё выполнено! 🎉";
        progressDescription.textContent = "Ты справилась со всеми задачами!";
    } else if (percentage >= 70) {
        progressTitle.textContent = "Почти готово! ";
        progressDescription.textContent = "Осталось совсем немного.";
    } else if (percentage >= 30) {
        progressTitle.textContent = "Отличный темп!";
        progressDescription.textContent = "Продолжай двигаться к своим целям.";
    } else {
        progressTitle.textContent = "Ты молодец!";
        progressDescription.textContent = "Каждый выполненный шаг приближает тебя к цели.";
    }
}


function renderUpcomingTasks() {
    upcomingList.innerHTML = "";
    const todayString = dateToInputValue(new Date());

    const upcomingTasks = tasks
        .filter((t) => !t.completed && t.date && t.date >= todayString)
        .sort((a, b) => a.date.localeCompare(b.date));

    if (upcomingTasks.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "upcoming-empty";
        emptyMessage.textContent = "Пока нет ближайших задач. Добавь задачу с датой ";
        upcomingList.appendChild(emptyMessage);
        return;
    }

    upcomingTasks.slice(0, 4).forEach((task) => {
        const item = document.createElement("div");
        item.className = "upcoming-task-item";

        const title = document.createElement("span");
        title.className = "upcoming-task-title";
        title.textContent = task.title;

        const date = document.createElement("span");
        date.className = "upcoming-task-date";
        const [y, m, d] = task.date.split("-");
        date.textContent = `${d}.${m}.${y}`;

        item.appendChild(title);
        item.appendChild(date);
        upcomingList.appendChild(item);
    });

    const remaining = upcomingTasks.length - 4;
    if (remaining > 0) {
        const more = document.createElement("p");
        more.className = "upcoming-empty";
        more.textContent = `И ещё ${remaining} ${pluralizeTasks(remaining)} в твоём списке`;
        upcomingList.appendChild(more);
    }
}

function updateMotivation() {
    const allDone = tasks.length > 0 && tasks.every((t) => t.completed);
    motivationText.textContent = getRandomPhrase(allDone ? celebrationPhrases : motivationPhrases);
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
                <h3>Пока здесь пусто </h3>
                <p>Все большие дела начинаются с маленького шага. Добавь свою первую задачу!</p>
                <button class="empty-state-btn" id="emptyAddTask" type="button">
                    + Добавить задачу
                </button>
            </div>
        `;
        document.getElementById("emptyAddTask")?.addEventListener("click", () => openForm.click());
        return;
    }

    let filteredTasks = tasks;
    if (currentTaskFilter === "active") {
        filteredTasks = tasks.filter((t) => !t.completed);
    } else if (currentTaskFilter === "completed") {
        filteredTasks = tasks.filter((t) => t.completed);
    }

    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "filter-empty-state";
        emptyMessage.textContent =
            currentTaskFilter === "active"
                ? "Все задачи выполнены! "
                : "Здесь пока нет выполненных задач.";
        tasksList.appendChild(emptyMessage);
        return;
    }

    const sortedTasks = [...filteredTasks].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.date && b.date) return 1;
        if (a.date && !b.date) return -1;
        if (!a.date && !b.date) return 0;
        return a.date.localeCompare(b.date);
    });

    sortedTasks.forEach((task, index) => {
        displayTask(task);
        const el = tasksList.lastElementChild;
        if (el) el.style.animationDelay = `${index * 0.08}s`;
    });
}

// Инициализация
loadTasks();
renderTasks();
updateProgress();
loadPhrase();
renderCalendar();

const savedTheme = localStorage.getItem("lumiTheme");
if (savedTheme) {
    applyTheme(savedTheme, false);
} else if (tg?.colorScheme === "dark") {
    applyTheme("dark", false);
} else {
    applyTheme("lavender", false);
}

const savedPage = localStorage.getItem("lastPage") || "home";
showPage(savedPage);

if (savedPage === "calendar") {
    const savedDate = localStorage.getItem("selectedCalendarDate");

    if (savedDate && isValidDateValue(savedDate)) {
        const [y, m] = savedDate.split("-").map(Number);

        currentYear = y;
        currentMonth = m - 1;

        renderCalendar();
        showTasksForDate(savedDate);

        document
            .querySelector(`.calendar-day[data-date="${savedDate}"]`)
            ?.classList.add("selected");
    }
}

if (tg) {
    tg.ready();
    tg.expand();

    tg.BackButton?.onClick(() => {
        if (closeTopModal()) return;
        if (currentPage !== "home") showPage("home");
    });

    tg.CloudStorage?.getItem?.("lumiTasks", (err, cloudValue) => {
        if (err || !cloudValue || localStorage.getItem("tasks")) return;
        try {
            const parsed = normalizeTasks(JSON.parse(cloudValue));
            if (parsed.length > 0) {
                tasks = parsed;
                localStorage.setItem("tasks", JSON.stringify(tasks));
                renderTasks();
                updateProgress();
                renderCalendar();
            }
        } catch (_) {}
    });

    syncBackButton();
}

