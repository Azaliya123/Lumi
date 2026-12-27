const openForm = document.getElementById("openForm");
const taskForm = document.getElementById("taskForm");
const cancelForm = document.getElementById("cancelForm");
const taskCreateForm = /** @type {HTMLFormElement} */ (document.getElementById("taskCreateForm"));

const confirmModal = document.getElementById("confirmModal");
const cancelDelete = document.getElementById("cancelDelete");
const confirmDelete = document.getElementById("confirmDelete");

const progressCount = document.getElementById("progressCount");
const progressFill = document.getElementById("progressFill");
const motivationText = document.getElementById("motivationText");

const taskTitle = /** @type {HTMLInputElement} */ (document.getElementById("taskTitle"));
const taskDescription = /** @type {HTMLTextAreaElement} */ (document.getElementById("taskDescription"));
const taskDate = /** @type {HTMLInputElement} */ (document.getElementById("taskDate"));
const taskDateButton = document.getElementById("taskDateButton");

const tasksList = document.getElementById("tasksList");

const editModal = document.getElementById("editModal");
const taskEditForm = document.getElementById("taskEditForm");
const editTitle = /** @type {HTMLInputElement} */ (document.getElementById("editTitle"));
const editDescription = /** @type {HTMLTextAreaElement} */ (document.getElementById("editDescription"));
const editDate = /** @type {HTMLInputElement} */ (document.getElementById("editDate"));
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
/** @type {NodeListOf<HTMLButtonElement>} */
const taskFilterOptions = document.querySelectorAll(".task-filter-option");

/** @type {HTMLElement} */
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

/** @type {NodeListOf<HTMLButtonElement>} */
const themeCards = document.querySelectorAll(".theme-card");

const telegramApp = Reflect.get(window, 'Telegram')?.WebApp;
const tg = telegramApp?.platform && telegramApp.platform !== 'unknown' ? telegramApp : undefined;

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
        event.target instanceof Node &&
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
        dayButton.textContent = String(day);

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
        const allowed = [
        "home",
        "tasks",
        "calendar",
        "habits",
        "design"
    ];
    currentPage = allowed.includes(page) ? page : "home";
    tracker.hidden = currentPage !== "habits";

    habitLink.classList.toggle(
        "active",
        !tracker.hidden
    );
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
        renderTasks();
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
        dayElement.textContent = String(day);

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
            taskCount.textContent = String(dayTasksCount);
            dayElement.appendChild(taskCount);
        }

        dayElement.addEventListener("click", () => {
            document.querySelectorAll(".calendar-day.selected").forEach((el) => el.classList.remove("selected"));
            dayElement.classList.add("selected");
            localStorage.setItem("selectedCalendarDate", dayDate);
            hapticImpact("light");
            showTasksForDate(dayDate);
        });

        if (dayTasksCount) {
        const list = tasks.filter(
            t => t.date === dayDate
        );

        if (list.some(overdue)) {
            dayElement.classList.add("late");
        } else if (list.every(t => t.completed)) {
            dayElement.classList.add("done");
        }
    }

    calendarDays.appendChild(dayElement);
    }
    refreshSelectedDateTasks();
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

    
    selectedDateTasks.replaceChildren();

    const add = document.createElement("button");

    add.type = "button";
    add.className = "add-task-btn";
    add.textContent = "+ Добавить на этот день";

    add.onclick = () => {
        openForm.click();

        taskDate.value = dateValue;

        updateDateButton(
            taskDate,
            taskDateButton
        );
    };

    selectedDateTasks.appendChild(add);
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
            complete(task,!task.completed);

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

        const info = document.createElement("div");

        info.className = "task-content";

        info.appendChild(title);

        showExtras(info, task);

        item.append(
            info,
            status,
            createTaskMenu(task)
        );
        selectedDateTasks.appendChild(item);
    });
}


prevMonth?.addEventListener("click", () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    localStorage.removeItem("selectedCalendarDate");
    showTasksForDate("");
    localStorage.setItem("calendarMonth", String(currentMonth));
    localStorage.setItem("calendarYear", String(currentYear));
    renderCalendar();
});

nextMonth?.addEventListener("click", () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    localStorage.removeItem("selectedCalendarDate");
    showTasksForDate("");
    localStorage.setItem("calendarMonth", String(currentMonth));
    localStorage.setItem("calendarYear", String(currentYear));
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
    fillExtras(taskCreateForm);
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

function commitForm(field, rollback) {
    try {
        saveTasks();
        return true;
    } catch (error) {
        rollback();
        console.error(error);
        field.setCustomValidity("Не удалось сохранить. Проверь разрешения и свободное место в хранилище браузера.");
        field.reportValidity();
        field.setCustomValidity("");
        return false;
    }
}
for (const field of [taskTitle, editTitle]) {
    field.required = true;
    field.oninput = () => field.setCustomValidity("");
}
for (const [id, form] of [["saveTask",taskCreateForm],["saveEdit",taskEditForm]]) {
    const button = document.getElementById(String(id));
    if (button instanceof HTMLButtonElement && form instanceof HTMLFormElement) {
        button.type = "submit";
        button.setAttribute("form",form.id);
    }
}
taskCreateForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = taskTitle.value.trim();
    if (!title) {
        hapticNotify("error");
        showToast("Введите название задачи!");
        taskTitle.setCustomValidity("Введи название задачи");
        taskTitle.reportValidity();
        return;
    }

    const created = {
        ...readExtras(taskCreateForm),
        id: generateTaskId(),
        title,
        description: taskDescription.value,
        date: taskDate.value,
        completed: false
    };
    tasks.push(created);
    if (!commitForm(taskTitle, () => tasks.pop())) return;
    taskSearch.value = "";
    currentTaskFilter = "all";
    taskFilterLabel.textContent = "Все задачи";
    taskFilterOptions.forEach(button => button.classList.toggle("active",button.dataset.filter === "all"));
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
        editTitle.setCustomValidity("Введи название задачи");
        editTitle.reportValidity();
        return;
    }

    const task = tasks.find((item) => item.id === taskToEditId);
    if (!task) {
        closeModal(editModal);
        taskToEditId = null;
        return;
    }

    const previous = {...task};
    task.title = title;
    task.description = editDescription.value;
    task.date = editDate.value;
    Object.assign(task,readExtras(taskEditForm,task));
    if (!commitForm(editTitle, () => Object.assign(task,previous))) return;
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
    const cloud = tg?.isVersionAtLeast?.("6.9") ? tg.CloudStorage : undefined;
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
        fillExtras(taskEditForm,task);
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
        complete(task,checkbox.checked);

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
    showExtras(taskContent,task);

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

    progressFill.setAttribute("aria-valuenow", String(percentage));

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

const taskSearch = /** @type {HTMLInputElement} */ (document.getElementById("taskSearch") || document.createElement("input"));
taskSearch.addEventListener("input", () => renderTasks(true));

function renderTasks(searchOnly = false) {
    if (!searchOnly) {renderUpcomingTasks(); chart();}
    const query = taskSearch.value.trim().toLowerCase();
    tasksList.innerHTML = "";

    if (tasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-illustration">
                    <svg width="148" viewBox="0 0 160 110" aria-hidden="true" fill="#d9c6ef" stroke="#745594" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <ellipse cx="80" cy="91" rx="72" ry="9" fill="#ece3fa" stroke="none"/>
                        <ellipse cx="94" cy="65" rx="50" ry="29"/>
                        <path d="M17 65L19 32L39 46Q50 43 59 46L78 32L80 67Q80 92 48 92T17 65Z"/>
                        <path d="M30 66q6 7 12 0m13 0q6 7 12 0M46 73h5l-2 2zM94 20h12L94 32h12m9-26h16l-16 16h16" fill="none"/>
                        <path d="M140 56Q160 99 80 92Q65 82 81 77Q128 83 128 65"/>
                    </svg>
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

    if (query) {
        filteredTasks = filteredTasks.filter(task =>
            [task.title, task.description, task.category || ""].some(value => value.toLowerCase().includes(query))
        );
    }
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "filter-empty-state";
        emptyMessage.textContent = query ? "Ничего не найдено. Измени запрос или фильтр." :
            currentTaskFilter === "active"
                ? "Все задачи выполнены! "
                : "Здесь пока нет выполненных задач.";
        tasksList.appendChild(emptyMessage);
        return;
    }

    const sortedTasks = [...filteredTasks].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!!a.important !== !!b.important) return a.important ? -1 : 1;
        if (!a.date && b.date) return 1;
        if (a.date && !b.date) return -1;
        if (!a.date && !b.date) return 0;
        return a.date.localeCompare(b.date);
    });

    sortedTasks.forEach((task, index) => {
        displayTask(task);
        const el = tasksList.lastElementChild;
        if (el instanceof HTMLElement) el.style.animationDelay = `${query ? 0 : Math.min(index, 5) * 0.055}s`;
    });
}

const el = id => document.getElementById(id);
for(const form of [taskCreateForm,taskEditForm]){
    form.insertAdjacentHTML('beforeend',`<details class="more"><summary>Категория, приоритет, повтор и подзадачи</summary>
    <label>Категория<input name="category" maxlength="32" placeholder="Учёба, дом…"></label>
    <div class="line"><label>Приоритет<select name="priority"><option>Обычный</option><option>Важный</option></select></label>
    <label>Повтор<select name="repeat"><option value="0">Никогда</option><option value="1">Каждый день</option><option value="7">Каждую неделю</option></select></label></div>
    <label>Подзадачи<textarea name="steps" placeholder="По одной на строку"></textarea></label></details>`);
}
function fillExtras(form,t={}){
    const f=form.elements;
    f.dueTime.value = t.time || "";
    f.category.value=t.category||'';
    f.priority.selectedIndex=t.important?1:0;
    f.repeat.value=t.repeat||0;
    f.steps.value=(t.steps||[]).map(x=>x.text).join('\n');
    form.querySelector('details').open=!!(t.category||t.repeat||t.important||t.steps?.length);
}
function readExtras(form,t={}){
    const f=form.elements;
    const old=[...(t.steps||[])];
    const steps=f.steps.value.split('\n').map(x=>x.trim()).filter(Boolean).map(text=>{
        const i=old.findIndex(x=>x.text===text);
        return i<0?{text,done:false}:old.splice(i,1)[0];
    });
    return {
        time: f.dueTime.value,
        category: f.category.value.trim(),
        important: !!f.priority.selectedIndex,
        repeat: +f.repeat.value,
        steps
    };
}
function showExtras(box,t){
        const late = overdue(t);

        if (t.time || late) {
            const note = document.createElement("small");

            note.textContent = [
                t.time,
                late && "Просрочено"
            ].filter(Boolean).join(" · ");

            if (late) {
                note.className = "late";
            }

            box.append(note);
        }
    const badge=document.createElement('small');
    badge.textContent=[t.important?'★ Важно':'',t.category,t.repeat===1?'↻ Ежедневно':t.repeat===7?'↻ Еженедельно':''].filter(Boolean).join(' · ');
    if(badge.textContent)box.append(badge);
    for(const step of t.steps||[]){
        const label=document.createElement('label'),cb=document.createElement('input');
        label.className='step';
        cb.type='checkbox';cb.checked=step.done;
        cb.onchange=()=>{step.done=cb.checked;saveTasks()};
        label.append(cb,step.text);box.append(label);
    }
}
function complete(t,done){
    t.completed=done;
    t.finished=done?dateToInputValue(new Date()):null;
    if(!done||!t.repeat||t.spawned)return;
    const date=new Date((t.date||t.finished)+'T12:00:00');
    const today=new Date(t.finished+'T12:00:00');
    do {date.setDate(date.getDate()+Number(t.repeat))} while(date<=today);
    const next={...t,id:generateTaskId(),date:dateToInputValue(date),completed:false,finished:null,
        steps:(t.steps||[]).map(x=>({...x,done:false}))};
    t.spawned=next.id;
    tasks.push(next);
}
function chart(){
    if (!el("period") || !el("bars") || !el("summary")) return;
    const n=Number((/** @type {HTMLSelectElement} */ (el('period'))).value);
    const days=Array.from({length:n},(_,i)=>{
        const d=new Date();d.setDate(d.getDate()+i-n+1);
        return {d,count:tasks.filter(t=>t.completed&&t.finished===dateToInputValue(d)).length};
    });
    const max=Math.max(1,...days.map(x=>x.count));
    el('bars').replaceChildren();
    for(const {d,count} of days){
        const bar=document.createElement('div');
        bar.title=d.toLocaleDateString('ru')+' · '+count;
        bar.setAttribute('aria-label',bar.title);
        bar.setAttribute('role','img');
        bar.innerHTML='<i style="height:'+ (4+count/max*66)+'px"></i>';
        if(n===7) bar.append(d.toLocaleDateString('ru',{weekday:'short'}));
        el('bars').append(bar);
    }
    el('summary').textContent='Выполнено за период · '+days.reduce((a,x)=>a+x.count,0);
}
if(el('period')) el('period').onchange=chart;
if(el('quick')) el('quick').onclick=()=>{showPage('tasks');openForm.click()};
const hints=['Разбей большую задачу на пару маленьких шагов.','Пора размять плечи и отдохнуть от экрана.','Выбери одно важное дело на сегодня.'];
let hint=0;
if(el('kitty')) el('kitty').onclick=()=>{
    el('tip').textContent=hints[hint++%hints.length];
    hapticImpact('light');
};
if (el("clock")) {
let timer=JSON.parse(localStorage.getItem('lumi-focus-v2')||'null')||{rest:false,left:1500,end:0};
function storeTimer(){localStorage.setItem('lumi-focus-v2',JSON.stringify(timer))}
function changeMode(rest){
    timer={rest,left:rest?300:1500,end:0};
    storeTimer();tick();
}
function tick(){
    if(timer.end){
        timer.left=Math.max(0,Math.ceil((timer.end-Date.now())/1000));
        if(!timer.left){
            showToast(timer.rest?'Перерыв окончен':'Время отдохнуть!');
            changeMode(!timer.rest);return;
        }
    }
    el('clock').textContent=[Math.floor(timer.left/60),timer.left%60].map(x=>String(x).padStart(2,'0')).join(':');
    el('mode').textContent=timer.rest?'Перерыв':'Фокус';
    el('switch').textContent=timer.rest?'Фокус':'Перерыв';
    el('start').textContent=timer.end?'Пауза':'Старт';
}
el('start').onclick=()=>{
    timer.end=timer.end?0:Date.now()+timer.left*1000;
    storeTimer();tick();
};
el('switch').onclick=()=>changeMode(!timer.rest);
el('reset').onclick=()=>changeMode(timer.rest);
tick();setInterval(tick,1000);
}
// Время выполнения задачи

for (const form of [taskCreateForm, taskEditForm]) {
    form.insertAdjacentHTML(
        "beforeend",
        `
        <label>
            Время (по желанию)
            <input type="time" name="dueTime">
        </label>
        `
    );
}

// Проверка просроченных задач

function overdue(t) {
    if (!t.date || t.completed) return false;

    const now = new Date();
    const today = dateToInputValue(now);

    return t.date < today || (
        t.date === today &&
        !!t.time &&
        t.time < now.toTimeString().slice(0, 5)
    );
}

// Кнопка «Сегодня»

const goToday = document.createElement("button");

goToday.type = "button";
goToday.className = "add-task-btn";
goToday.textContent = "Сегодня";

document.querySelector(
    "#calendarSection .section-header"
).append(goToday);

goToday.onclick = () => {
    const now = new Date();

    currentMonth = now.getMonth();
    currentYear = now.getFullYear();

    localStorage.setItem(
        "calendarMonth",
        String(currentMonth)
    );

    localStorage.setItem(
        "calendarYear",
        String(currentYear)
    );

    renderCalendar();

    const btnToday = calendarDays.querySelector(
        "button.today"
    );

    if (btnToday instanceof HTMLButtonElement) {
        btnToday.click();
    }
};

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
// ================================
// ТРЕКЕР ПРИВЫЧЕК LUMI
// ================================

// Новый пункт меню

const habitLink = document.createElement("a");

habitLink.href = "#";
habitLink.textContent = "Привычки";

designLink.before(habitLink);

habitLink.onclick = (event) => {
    event.preventDefault();

    showPage("habits");
    drawHabits();
};

// Создание раздела

const tracker = document.createElement("section");

tracker.id = "habits";

designSection.before(tracker);

tracker.innerHTML = `
    <div class="line">

        <h2>Мои привычки</h2>

        <b id="hRing"></b>

    </div>

    <p id="hStats" aria-live="polite"></p>

    <details open>

        <summary>＋ Новая привычка</summary>

        <form>

            <input
                name="title"
                placeholder="Например, читать 10 минут"
                required
                maxlength="60"
            >

            <select name="icon" aria-label="Значок">

                <option>🌱</option>
                <option>📚</option>
                <option>🎨</option>
                <option>🎵</option>
                <option>🌙</option>
                <option>💧</option>
                <option>🌷</option>
                <option>🧘</option>
                <option>🐰</option>
                <option>✨</option>
                <option>📝</option>
                <option>🌸</option>

            </select>

            <input
                name="color"
                type="color"
                value="#9372c8"
                aria-label="Цвет привычки"
            >

            <div class="week"></div>

            <button type="submit">
                Добавить привычку
            </button>

        </form>

    </details>

    <div id="hList"></div>
`;

// Дни недели

const hf = tracker.querySelector("form");

const week = [
    "Пн", "Вт", "Ср", "Чт",
    "Пт", "Сб", "Вс"
];

hf.querySelector(".week").innerHTML = week.map(
    (day, index) => `
        <label>
            ${day}
            <br>
            <input
                type="checkbox"
                name="days"
                value="${index}"
                checked
            >
        </label>
    `
).join("");

// Хранилище привычек

const hKey = "lumi-habits-v1";

let habits = JSON.parse(
    localStorage.getItem(hKey) || "[]"
);

const hDate = () => dateToInputValue(new Date());

// Сохранение

function storeHabits() {

    localStorage.setItem(
        hKey,
        JSON.stringify(habits)
    );

    drawHabits();
}

// Добавление привычки

hf.onsubmit = (event) => {

    event.preventDefault();

    const data = new FormData(hf);

    const title = String(
        data.get("title")
    ).trim();

    const days = data.getAll("days").map(Number);

    if (!title || !days.length) {

        showToast(
            "Введи название и выбери дни"
        );

        return;
    }

    habits.push({
        title: title,
        days: days,
        icon: data.get("icon"),
        color: data.get("color"),
        start: hDate(),
        done: []
    });

    hf.reset();

    tracker.querySelector("details").open = false;

    storeHabits();

    showToast("Новая привычка добавлена!");
};

// Отображение привычек

// ================================
// КАЛЕНДАРЬ ПРИВЫЧЕК LUMI
// ================================

const journal = document.createElement("div");

journal.id = "journal";

journal.innerHTML = `

    <div id="hBoard"></div>

    <div id="hMonth">

        <div class="line">

            <button aria-label="Предыдущий месяц">
                ‹
            </button>

            <b></b>

            <button aria-label="Следующий месяц">
                ›
            </button>

        </div>

        <div id="hGrid"></div>

        <p id="hTotal"></p>

        <div class="line">

            <b id="hDateLabel"></b>

            <button>Сегодня</button>

        </div>

        <div id="hChecks"></div>

    </div>
`;

// Размещаем календарь рядом с привычками

const newHabit = tracker.querySelector("details");

newHabit.before(journal);

journal.querySelector("#hBoard").append(
    newHabit,
    document.getElementById("hList")
);

newHabit.open = !habits.length;

// Выбранная дата

let picked = new Date();

const grid = document.getElementById("hGrid");

const checks = document.getElementById("hChecks");

const [back, forward, jump] =
    document.getElementById("hMonth")
    .querySelectorAll("button");

// Выбор даты

function pickDate(date) {
    picked = date;
    drawMonth();
}

// Предыдущий месяц

back.onclick = () => {
    pickDate(
        new Date(
            picked.getFullYear(),
            picked.getMonth() - 1,
            1
        )
    );
};

// Следующий месяц

forward.onclick = () => {
    pickDate(
        new Date(
            picked.getFullYear(),
            picked.getMonth() + 1,
            1
        )
    );
};

// Возвращение к сегодняшнему дню

jump.onclick = () => {
    pickDate(new Date());
};

// Отрисовка календаря

function drawMonth() {

    const today = hDate();

    const key = dateToInputValue(picked);

    const y = picked.getFullYear();

    const m = picked.getMonth();

    const first = new Date(y, m, 1);

    const offset = (first.getDay() + 6) % 7;

    const length = new Date(
        y, m + 1, 0
    ).getDate();

    // Находим первую созданную привычку

    const earliest = habits.reduce(
        (a, h) => h.start < a ? h.start : a,
        today
    );

    back.disabled =
        key.slice(0, 7) <= earliest.slice(0, 7);

    forward.disabled =
        key.slice(0, 7) >= today.slice(0, 7);

    // Название месяца

    journal.querySelector("#hMonth b").textContent =
        picked.toLocaleDateString("ru", {
            month: "long",
            year: "numeric"
        });

    // Дни недели

    grid.innerHTML = week.map(
        d => "<span>" + d + "</span>"
    ).join("");

    checks.replaceChildren();

    // Выбранный день

    document.getElementById(
        "hDateLabel"
    ).textContent = picked.toLocaleDateString(
        "ru",
        {
            day: "numeric",
            month: "long"
        }
    );

    let total = 0;
    let filled = 0;

    // Создаём дни месяца

    for (let i = 1; i <= length; i++) {

        const date = new Date(y, m, i);

        const k = dateToInputValue(date);

        const plan = habits.filter(
            h =>
                h.start <= k &&
                h.days.includes(
                    (date.getDay() + 6) % 7
                )
        );

        const count = plan.filter(
            h => h.done.includes(k)
        ).length;

        // Считаем прогресс

        if (k <= today) {
            total += plan.length;
            filled += count;
        }

        const cell = document.createElement("button");

        cell.textContent = String(i);

        if (i === 1) {
            cell.style.gridColumnStart =
                String(offset + 1);
        }

        cell.disabled = k > today;

        cell.title = plan.length
            ? count + " из " + plan.length
            : "Нет привычек";

        cell.setAttribute(
            "aria-label",
            date.toLocaleDateString("ru") +
            " · " + cell.title
        );

        // Выделение выбранного дня

        cell.classList.toggle(
            "picked",
            k === key
        );

        // Цвет заполнения

        if (count) {
            cell.classList.add(
                count === plan.length
                    ? "full"
                    : "some"
            );
        }

        cell.onclick = () => pickDate(date);

        grid.append(cell);

        if (k !== key) continue;

        // Если на день ничего не запланировано

        if (!plan.length) {
            checks.textContent =
                "На этот день ничего не запланировано";
        }

        // Привычки выбранного дня

        for (const h of plan) {

            const row = document.createElement("label");

            const box = document.createElement("input");

            box.type = "checkbox";

            box.checked = h.done.includes(k);

            box.onchange = () => {

                if (box.checked) {
                    h.done.push(k);
                } else {
                    h.done = h.done.filter(
                        d => d !== k
                    );
                }

                storeHabits();
            };

            row.append(
                box,
                h.icon + " " + h.title
            );

            checks.append(row);
        }
    }

    // Итоговая статистика

    document.getElementById("hTotal").textContent =
        total
            ? "За месяц выполнено " +
              filled + " из " + total +
              " · " +
              Math.round(100 * filled / total) +
              "%"
            : "Пока нет запланированных дней";
}

// Обновление привычек

function drawHabits() {
    drawMonth();

    const now = new Date();
    const today = hDate();

    const index = (now.getDay() + 6) % 7;

    // Привычки на сегодня

    const planned = habits.filter(
        habit => habit.days.includes(index)
    );

    const count = planned.filter(
        habit => habit.done.includes(today)
    ).length;

    // Статистика за месяц

    const month = habits.reduce(
        (total, habit) => {

            const completedDays = habit.done.filter(
                date => date.startsWith(
                    today.slice(0, 7)
                )
            );

            return total + completedDays.length;

        }, 0
    );

    // Круговой прогресс

    const ring = document.getElementById("hRing");

    ring.textContent = planned.length
        ? count + "/" + planned.length
        : "—";

    const percentage =
        100 * count / (planned.length || 1);

    ring.style.setProperty(
        "--part",
        percentage + "%"
    );

    // Текст статистики

    const stats = document.getElementById("hStats");

    stats.textContent = (
        planned.length
            ? "Сегодня выполнено " +
              count + " из " + planned.length
            : "На сегодня нет привычек"
    ) + " · Отметок за месяц — " + month;

    const list = document.getElementById("hList");

    list.replaceChildren();

    // Пустой список

    if (habits.length === 0) {

        list.innerHTML = `
            <div class="habit-empty">

                <div class="habit-empty-icon">🌱</div>

                <h3>Начни с маленького шага</h3>

                <p>
                    Добавь свою первую привычку
                    и наблюдай за прогрессом.
                </p>

            </div>
        `;

        return;
    }

    // Карточки привычек

    for (const habit of habits) {

        const card = document.createElement("article");

        card.style.setProperty(
            "--ink",
            habit.color
        );

        card.innerHTML = `
            <div class="line">

                <strong></strong>

                <button type="button">
                    Удалить
                </button>

            </div>

            <div class="week"></div>
        `;

        card.querySelector("strong").textContent =
            habit.icon + " " + habit.title;

        // Удаление привычки

        card.querySelector("button").onclick = () => {

            const confirmed = confirm(
                "Удалить привычку «" +
                habit.title +
                "» и все её отметки?"
            );

            if (!confirmed) return;

            habits = habits.filter(
                item => item !== habit
            );

            storeHabits();
        };

        // Дни текущей недели

        week.forEach((day, i) => {

            const date = new Date(now);

            date.setDate(
                now.getDate() + i - index
            );

            const key = dateToInputValue(date);

            const btn = document.createElement("button");

            btn.type = "button";

            const done = habit.done.includes(key);

            // Запрещаем отметки будущих дней

            btn.disabled =
                !habit.days.includes(i) ||
                key > today ||
                key < habit.start;

            btn.innerHTML =
                day + "<br>" +
                (done ? "✓" : date.getDate());

            btn.setAttribute(
                "aria-pressed",
                String(done)
            );

            // Выделение сегодняшнего дня

            if (i === index) {
                btn.className = "current";
            }

            // Отметка выполнения

            btn.onclick = () => {

                if (done) {

                    habit.done = habit.done.filter(
                        date => date !== key
                    );

                } else {

                    habit.done.push(key);
                }

                storeHabits();
            };

            card.querySelector(".week").append(btn);
        });

        list.append(card);
    }
}

// Первоначальная загрузка

drawHabits();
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

    if (tg.isVersionAtLeast?.("6.9")) tg.CloudStorage?.getItem?.("lumiTasks", (err, cloudValue) => {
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
// ================================
// ИНТЕРАКТИВНЫЙ ЗАЙЧИК LUMI
// ================================

const lumiBunny = document.querySelector(".lumi-bunny");

const bunnyContainer = document.querySelector(
    ".welcome-decoration"
);

if (lumiBunny && bunnyContainer instanceof HTMLElement) {

    const bunnyReactions = [
        "happy",
        "wiggle",
        "sparkles",
        "shy",
        "curious"
    ];

    let lastReaction = "";
    let bunnyBusy = false;

    bunnyContainer.removeAttribute("aria-hidden");
    bunnyContainer.setAttribute("role", "button");
    bunnyContainer.setAttribute("tabindex", "0");

    bunnyContainer.setAttribute(
        "aria-label",
        "Погладить зайчика Люми"
    );

    // Создание волшебных звёздочек

    function createBunnySparkles() {

        for (let i = 0; i < 7; i++) {

            const sparkle = document.createElement("span");

            sparkle.className = "lumi-sparkle";
            sparkle.textContent = "✦";

            sparkle.setAttribute("aria-hidden", "true");

            const leftSide = Math.random() < 0.5;

            sparkle.style.left = leftSide
                ? (3 + Math.random() * 12) + "%"
                : (83 + Math.random() * 10) + "%";

            sparkle.style.top =
                (25 + Math.random() * 40) + "%";

            sparkle.style.fontSize =
                (12 + Math.random() * 14) + "px";

            sparkle.style.setProperty(
                "--spark-x",
                (Math.random() * 100 - 50) + "px"
            );

            sparkle.style.setProperty(
                "--spark-y",
                -(30 + Math.random() * 60) + "px"
            );

            sparkle.style.animationDelay =
                (Math.random() * 0.25) + "s";

            bunnyContainer.appendChild(sparkle);

            setTimeout(() => {
                sparkle.remove();
            }, 1600);
        }
    }

    // Случайная реакция зайчика

    function reactBunny() {

        if (bunnyBusy) return;

        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) return;

        bunnyBusy = true;

        // Исключаем повтор предыдущей реакции

        const availableReactions = bunnyReactions.filter(
            reaction => reaction !== lastReaction
        );

        const randomReaction = availableReactions[
            Math.floor(
                Math.random() * availableReactions.length
            )
        ];

        lastReaction = randomReaction;

        lumiBunny.classList.add(randomReaction);

        if (randomReaction === "sparkles") {
            createBunnySparkles();
        }

        // Возвращаем обычную анимацию

        setTimeout(() => {

            lumiBunny.classList.remove(randomReaction);

            bunnyBusy = false;

        }, 1600);
    }

    // Нажатие мышкой или пальцем

    bunnyContainer.addEventListener(
        "click",
        reactBunny
    );

    // Управление с клавиатуры

    bunnyContainer.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();
                reactBunny();
            }

        }
    );
}
