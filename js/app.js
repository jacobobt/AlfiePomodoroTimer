// Esperamos a que el HTML esté cargado antes de buscar elementos con querySelector.
// Esto evita errores cuando JavaScript intenta usar elementos que todavía no existen.
document.addEventListener("DOMContentLoaded", () => {
  // Las duraciones se guardan en minutos porque es la unidad que entiende el usuario.
  // Solo las convertimos a segundos cuando el temporizador las necesita.
  const DEFAULT_SETTINGS = {
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
    soundEnabled: true,
    soundVolume: 60,
    compactMode: false,
    sessionCheckpoints: true,
  };

  const SETTINGS_LIMITS = {
    focus: 420,
    shortBreak: 60,
    longBreak: 90,
  };

  const MODE_LABELS = {
    focus: "Concentración",
    shortBreak: "Descanso corto",
    longBreak: "Descanso largo",
  };

  const STATS_TEXT = {
    days: ["Horas por día", "Comparación de los últimos 7 días."],
    weeks: ["Horas por semana", "Comparación de las últimas 8 semanas."],
    months: ["Horas por mes", "Comparación de los últimos 12 meses."],
    years: ["Horas por año", "Comparación de los últimos 5 años."],
  };

  const SETTINGS_STORAGE_BASE = "alfie-timer-settings";
  const SESSIONS_STORAGE_BASE = "alfie-study-sessions";
  const PROJECTS_STORAGE_BASE = "alfie-study-projects";
  const ACTIVE_SESSION_STORAGE_BASE = "alfie-active-session";
  const LEGACY_STORAGE_OWNER_KEY = "alfie-legacy-storage-owner";
  const activeUserId = getActiveUserId();
  const storageOwner = activeUserId ? `user:${activeUserId}` : "guest";
  const SETTINGS_STORAGE_KEY = `${SETTINGS_STORAGE_BASE}:${storageOwner}`;
  const SESSIONS_STORAGE_KEY = `${SESSIONS_STORAGE_BASE}:${storageOwner}`;
  const PROJECTS_STORAGE_KEY = `${PROJECTS_STORAGE_BASE}:${storageOwner}`;
  const ACTIVE_SESSION_STORAGE_KEY = `${ACTIVE_SESSION_STORAGE_BASE}:${storageOwner}`;
  const sessionSafety = window.AlfieSessionSafety;

  function getActiveUserId() {
    try {
      return JSON.parse(localStorage.getItem("alfie-auth-user"))?.id || "";
    } catch {
      return "";
    }
  }

  function migrateLegacyStorage() {
    if (!activeUserId) return;

    const legacyOwner = localStorage.getItem(LEGACY_STORAGE_OWNER_KEY);
    const canClaimLegacyData = !legacyOwner || legacyOwner === activeUserId;
    if (!canClaimLegacyData) return;

    let legacyDataFound = false;

    [
      [SETTINGS_STORAGE_BASE, SETTINGS_STORAGE_KEY],
      [PROJECTS_STORAGE_BASE, PROJECTS_STORAGE_KEY],
      [SESSIONS_STORAGE_BASE, SESSIONS_STORAGE_KEY],
    ].forEach(([legacyKey, namespacedKey]) => {
      const value = localStorage.getItem(legacyKey);
      if (value === null) return;

      legacyDataFound = true;
      // Cada tipo de dato se migra por separado por si una migracion anterior quedo a medias.
      if (localStorage.getItem(namespacedKey) === null) {
        localStorage.setItem(namespacedKey, value);
      }
    });

    if (legacyDataFound) localStorage.setItem(LEGACY_STORAGE_OWNER_KEY, activeUserId);
  }

  // La primera cuenta conserva los datos creados antes de añadir usuarios.
  migrateLegacyStorage();

  // Guardamos todos los elementos del DOM en un objeto para tenerlos localizados.
  // Es la misma idea que usar variables como btnLogin, formRegistro, tablaUsuarios, etc.
  const elements = {
    time: document.querySelector("#timer-time"),
    label: document.querySelector("#timer-label"),
    status: document.querySelector("#timer-status"),
    progress: document.querySelector(".timer__progress"),
    modeButtons: document.querySelectorAll("[data-mode]"),
    toggleButton: document.querySelector("#toggle-timer"),
    saveSessionButton: document.querySelector("#save-session"),
    resetButton: document.querySelector("#reset-timer"),
    compactTime: document.querySelector("#compact-timer-time"),
    compactStatus: document.querySelector("#compact-timer-status"),
    compactToggleButton: document.querySelector("#compact-toggle-timer"),
    compactSaveSessionButton: document.querySelector("#compact-save-session"),
    compactResetButton: document.querySelector("#compact-reset-timer"),
    compactProjectInput: document.querySelector("#compact-project-select"),
    compactTaskInput: document.querySelector("#compact-task-select"),
    studyForm: document.querySelector("#study-form"),
    projectInput: document.querySelector("#project-select"),
    taskInput: document.querySelector("#task-select"),
    sessionNotes: document.querySelector("#session-notes"),
    todayStudyTime: document.querySelector("#today-study-time"),
    todaySessionCount: document.querySelector("#today-session-count"),
    todaySessionsList: document.querySelector("#today-sessions-list"),
    emptySessionsMessage: document.querySelector("#empty-sessions-message"),
    historyDate: document.querySelector("#history-date"),
    historyStudyTime: document.querySelector("#history-study-time"),
    historySessionCount: document.querySelector("#history-session-count"),
    historySessionsList: document.querySelector("#history-sessions-list"),
    historyEmptyMessage: document.querySelector("#history-empty-message"),
    statsRangeButtons: document.querySelectorAll("[data-stats-range]"),
    statsChartTitle: document.querySelector("#stats-chart-title"),
    statsChartDescription: document.querySelector("#stats-chart-description"),
    statsTotal: document.querySelector("#stats-total"),
    statsAverage: document.querySelector("#stats-average"),
    statsBest: document.querySelector("#stats-best"),
    statsCanvas: document.querySelector("#study-chart"),
    statsEmptyMessage: document.querySelector("#stats-empty-message"),
    projectRangeButtons: document.querySelectorAll("[data-project-range]"),
    projectStatsTotal: document.querySelector("#project-stats-total"),
    projectStatsCount: document.querySelector("#project-stats-count"),
    projectStatsSessions: document.querySelector("#project-stats-sessions"),
    projectStatsEmpty: document.querySelector("#project-stats-empty"),
    projectStatsList: document.querySelector("#project-stats-list"),
    projectTaskDetail: document.querySelector("#project-task-detail"),
    projectTaskTitle: document.querySelector("#project-task-title"),
    projectTaskSummary: document.querySelector("#project-task-summary"),
    projectTaskList: document.querySelector("#project-task-list"),
    calendarPrevious: document.querySelector("#calendar-previous"),
    calendarNext: document.querySelector("#calendar-next"),
    calendarMonthLabel: document.querySelector("#calendar-month-label"),
    calendarMonthTotal: document.querySelector("#calendar-month-total"),
    calendarStudyDays: document.querySelector("#calendar-study-days"),
    calendarBestDay: document.querySelector("#calendar-best-day"),
    calendarCurrentStreak: document.querySelector("#calendar-current-streak"),
    calendarBestStreak: document.querySelector("#calendar-best-streak"),
    studyCalendar: document.querySelector("#study-calendar"),
    projectForm: document.querySelector("#project-form"),
    newProjectName: document.querySelector("#new-project-name"),
    projectsList: document.querySelector("#projects-list"),
    projectsEmptyMessage: document.querySelector("#projects-empty-message"),
    manualSessionModal: document.querySelector("#manual-session-modal"),
    manualSessionForm: document.querySelector("#manual-session-form"),
    manualProject: document.querySelector("#manual-project"),
    manualTask: document.querySelector("#manual-task"),
    manualDate: document.querySelector("#manual-date"),
    manualStartTime: document.querySelector("#manual-start-time"),
    manualSessionError: document.querySelector("#manual-session-error"),
    openManualSessionButton: document.querySelector("#open-manual-session"),
    settingsModal: document.querySelector("#settings-modal"),
    settingsForm: document.querySelector("#settings-form"),
    openSettingsButton: document.querySelector("#open-settings"),
    soundEnabled: document.querySelector("#sound-enabled"),
    compactMode: document.querySelector("#compact-mode-enabled"),
    sessionCheckpoints: document.querySelector("#session-checkpoints-enabled"),
    soundVolume: document.querySelector("#sound-volume"),
    soundVolumeValue: document.querySelector("#sound-volume-value"),
    testSoundButton: document.querySelector("#test-sound"),
    exportDataButton: document.querySelector("#export-data"),
    importDataInput: document.querySelector("#import-data"),
    dataBackupStatus: document.querySelector("#data-backup-status"),
    checkpointPanels: document.querySelectorAll("[data-session-checkpoint]"),
    checkpointTitles: document.querySelectorAll("[data-checkpoint-title]"),
    checkpointDescriptions: document.querySelectorAll("[data-checkpoint-description]"),
    checkpointActions: document.querySelectorAll("[data-checkpoint-actions]"),
    checkpointContinueButtons: document.querySelectorAll("[data-checkpoint-continue]"),
    checkpointPauseButtons: document.querySelectorAll("[data-checkpoint-pause]"),
  };

  const settingsModal = new bootstrap.Modal(elements.settingsModal);
  const manualSessionModal = new bootstrap.Modal(elements.manualSessionModal);
  const circleRadius = 128;
  const circleLength = 2 * Math.PI * circleRadius;
  elements.progress.style.strokeDasharray = circleLength;

  let settings = loadSettings();
  let currentMode = "focus";
  let totalSeconds = settings[currentMode] * 60;
  let remainingSeconds = totalSeconds;
  let timerId = null;
  let endsAt = null;
  let sessionIsActive = false;
  let sessionStartedAt = null;
  let activeSessionProject = "";
  let activeSessionTask = "";
  let activeSessionProjectId = "";
  let activeSessionTaskId = "";
  let studySessions = loadStudySessions();
  let projects = loadProjects();
  let currentStatsRange = "days";
  let currentProjectRange = "month";
  let selectedProjectStatsKey = "";
  let currentCalendarDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let statsResizeId = null;
  let audioContext = null;
  let nextCheckpointElapsed = null;
  let pendingCheckpointElapsed = null;
  let checkpointOpenedAt = null;
  let checkpointPanelState = "hidden";
  let lastPersistedRemaining = null;

  function normalizeSettings(rawSettings = {}) {
    const normalized = { ...DEFAULT_SETTINGS };

    Object.entries(SETTINGS_LIMITS).forEach(([key, maximum]) => {
      const value = Number(rawSettings[key]);
      normalized[key] = Number.isFinite(value)
        ? Math.min(maximum, Math.max(1, Math.round(value)))
        : DEFAULT_SETTINGS[key];
    });

    normalized.soundEnabled = rawSettings.soundEnabled !== false;
    const soundVolume = Number(rawSettings.soundVolume ?? DEFAULT_SETTINGS.soundVolume);
    normalized.soundVolume = Number.isFinite(soundVolume)
      ? Math.min(100, Math.max(0, soundVolume))
      : DEFAULT_SETTINGS.soundVolume;
    normalized.compactMode = rawSettings.compactMode === true;
    normalized.sessionCheckpoints = rawSettings.sessionCheckpoints !== false;
    return normalized;
  }

  function loadSettings() {
    const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);

    if (!savedSettings) {
      return { ...DEFAULT_SETTINGS };
    }

    try {
      // JSON.parse convierte el texto guardado en localStorage otra vez en objeto.
      // Combinamos con DEFAULT_SETTINGS por si en el futuro añadimos más opciones.
      return normalizeSettings(JSON.parse(savedSettings));
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function loadStudySessions() {
    const savedSessions = localStorage.getItem(SESSIONS_STORAGE_KEY);

    if (!savedSessions) {
      return [];
    }

    try {
      return JSON.parse(savedSessions);
    } catch {
      return [];
    }
  }

  function saveStudySessions() {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(studySessions));
    notifyStudyDataChanged();
  }

  function loadProjects() {
    const savedProjects = localStorage.getItem(PROJECTS_STORAGE_KEY);

    if (!savedProjects) {
      return [];
    }

    try {
      return JSON.parse(savedProjects);
    } catch {
      return [];
    }
  }

  function saveProjects() {
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    notifyStudyDataChanged();
  }

  function getWorldData() {
    return {
      projects,
      sessions: studySessions,
      selectedProjectId: elements.projectInput.value,
    };
  }

  function notifyWorldDataChanged() {
    window.dispatchEvent(new CustomEvent("alfie:world-data", { detail: getWorldData() }));
  }

  function notifyStudyDataChanged() {
    // sync.js escucha este evento sin necesidad de mezclar su lógica con el temporizador.
    window.dispatchEvent(new CustomEvent("alfie:data-changed"));
    notifyWorldDataChanged();
  }

  function createId(prefix) {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  function getElapsedFocusSeconds() {
    return sessionSafety.getElapsedSeconds(totalSeconds, remainingSeconds);
  }

  function usesSessionCheckpoints() {
    return currentMode === "focus"
      && sessionSafety.shouldUseCheckpoints(totalSeconds, settings.sessionCheckpoints);
  }

  function hideCheckpointPanel() {
    checkpointPanelState = "hidden";
    elements.checkpointPanels.forEach((panel) => {
      panel.classList.add("d-none");
      panel.removeAttribute("data-state");
    });
  }

  function showCheckpointPanel({
    state,
    title,
    description,
    continueText = "",
    pauseText = "",
    showActions = true,
  }) {
    checkpointPanelState = state;
    elements.checkpointPanels.forEach((panel) => {
      panel.classList.remove("d-none");
      panel.dataset.state = state;
    });
    elements.checkpointTitles.forEach((element) => { element.textContent = title; });
    elements.checkpointDescriptions.forEach((element) => { element.textContent = description; });
    elements.checkpointActions.forEach((element) => {
      element.classList.toggle("d-none", !showActions);
    });
    elements.checkpointContinueButtons.forEach((button) => { button.textContent = continueText; });
    elements.checkpointPauseButtons.forEach((button) => { button.textContent = pauseText; });
  }

  function initializeCheckpointSchedule(elapsedSeconds = 0) {
    pendingCheckpointElapsed = null;
    checkpointOpenedAt = null;
    nextCheckpointElapsed = usesSessionCheckpoints()
      ? sessionSafety.getNextCheckpointElapsed(elapsedSeconds)
      : null;
    hideCheckpointPanel();
  }

  function clearActiveSessionStorage() {
    localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    lastPersistedRemaining = null;
  }

  function persistActiveSession(force = false) {
    if (!hasActiveFocusSession()) {
      clearActiveSessionStorage();
      return;
    }

    const safeRemainingSeconds = pendingCheckpointElapsed === null
      ? remainingSeconds
      : sessionSafety.getRemainingAtCheckpoint(totalSeconds, pendingCheckpointElapsed);

    if (!force && safeRemainingSeconds === lastPersistedRemaining) return;

    const activeSession = {
      version: 1,
      totalSeconds,
      remainingSeconds: safeRemainingSeconds,
      sessionStartedAt: sessionStartedAt.toISOString(),
      projectId: activeSessionProjectId,
      taskId: activeSessionTaskId,
      project: activeSessionProject,
      task: activeSessionTask,
      notes: elements.sessionNotes.value,
      nextCheckpointElapsed,
      savedAt: new Date().toISOString(),
    };

    localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(activeSession));
    lastPersistedRemaining = safeRemainingSeconds;
  }

  function showRecoveredSessionMessage() {
    showCheckpointPanel({
      state: "paused",
      title: "Sesión recuperada y pausada",
      description: "El tiempo fuera de Alfie no se ha contado.",
      showActions: false,
    });
  }

  function restoreActiveSession() {
    let savedSession;

    try {
      savedSession = JSON.parse(localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY));
    } catch {
      clearActiveSessionStorage();
      return false;
    }

    const project = findProject(String(savedSession?.projectId || ""));
    const parsedStart = new Date(savedSession?.sessionStartedAt);
    const savedTotal = Number(savedSession?.totalSeconds);
    const savedRemaining = Number(savedSession?.remainingSeconds);
    const validSession = project
      && Number.isFinite(savedTotal)
      && savedTotal > 0
      && Number.isFinite(savedRemaining)
      && savedRemaining >= 0
      && savedRemaining <= savedTotal
      && !Number.isNaN(parsedStart.getTime());

    if (!validSession) {
      clearActiveSessionStorage();
      return false;
    }

    currentMode = "focus";
    totalSeconds = Math.round(savedTotal);
    remainingSeconds = Math.round(savedRemaining);
    sessionIsActive = true;
    sessionStartedAt = parsedStart;
    activeSessionProjectId = project.id;
    activeSessionTaskId = String(savedSession.taskId || "");
    activeSessionProject = project.name;
    activeSessionTask = String(savedSession.task || "");
    elements.sessionNotes.value = String(savedSession.notes || "");

    elements.projectInput.value = project.id;
    fillTaskSelect(elements.projectInput, elements.taskInput);
    elements.taskInput.value = findTask(project, activeSessionTaskId) ? activeSessionTaskId : "";
    elements.compactProjectInput.value = project.id;
    fillTaskSelect(elements.compactProjectInput, elements.compactTaskInput);
    elements.compactTaskInput.value = findTask(project, activeSessionTaskId) ? activeSessionTaskId : "";

    const elapsedSeconds = getElapsedFocusSeconds();
    const savedCheckpoint = Number(savedSession.nextCheckpointElapsed);
    nextCheckpointElapsed = usesSessionCheckpoints() && Number.isFinite(savedCheckpoint)
      && savedCheckpoint > elapsedSeconds
      ? savedCheckpoint
      : usesSessionCheckpoints()
        ? sessionSafety.getNextCheckpointElapsed(elapsedSeconds)
        : null;
    pendingCheckpointElapsed = null;
    checkpointOpenedAt = null;
    lastPersistedRemaining = remainingSeconds;
    endsAt = null;
    timerId = null;

    elements.label.textContent = MODE_LABELS.focus;
    elements.modeButtons.forEach((button) => {
      const isSelected = button.dataset.mode === "focus";
      button.classList.toggle("active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
    setStatus("paused");
    renderTimer();
    updateSessionControls();
    showRecoveredSessionMessage();
    return true;
  }

  function findProject(projectId) {
    return projects.find((project) => project.id === projectId);
  }

  function findTask(project, taskId) {
    return project?.tasks.find((task) => task.id === taskId);
  }

  function migrateProjectsFromSessions() {
    let projectsChanged = false;
    let sessionsChanged = false;

    // Las sesiones antiguas tenían nombres, pero no identificadores.
    // Este recorrido crea su proyecto y tarea sin perder ninguna hora guardada.
    studySessions.forEach((session) => {
      // Si ya tiene identificador, la sesión ya fue migrada. No recreamos
      // proyectos que el usuario haya eliminado posteriormente del catálogo.
      if (session.projectId) return;

      let project;

      if (session.project) {
        project = projects.find((item) => {
          return item.name.toLowerCase() === session.project.toLowerCase();
        });
      }

      if (!project && session.project) {
        project = {
          id: createId("project"),
          name: session.project,
          tasks: [],
          createdAt: new Date().toISOString(),
        };
        projects.push(project);
        projectsChanged = true;
      }

      if (!project) return;

      if (session.projectId !== project.id) {
        session.projectId = project.id;
        sessionsChanged = true;
      }

      if (!session.task) return;

      let task = findTask(project, session.taskId);
      if (!task) {
        task = project.tasks.find((item) => {
          return item.name.toLowerCase() === session.task.toLowerCase();
        });
      }

      if (!task) {
        task = { id: createId("task"), name: session.task };
        project.tasks.push(task);
        projectsChanged = true;
      }

      if (session.taskId !== task.id) {
        session.taskId = task.id;
        sessionsChanged = true;
      }
    });

    if (projectsChanged) saveProjects();
    if (sessionsChanged) saveStudySessions();
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  }

  function formatStudyDuration(seconds) {
    if (seconds > 0 && seconds < 60) {
      return "< 1 min";
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours} h ${String(minutes).padStart(2, "0")} min`;
  }

  function formatClockTime(dateText) {
    return new Date(dateText).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatSessionCount(numberOfSessions) {
    return `${numberOfSessions} ${numberOfSessions === 1 ? "sesión" : "sesiones"}`;
  }

  function formatDayCount(numberOfDays) {
    return `${numberOfDays} ${numberOfDays === 1 ? "día" : "días"}`;
  }

  function formatCompactDuration(seconds) {
    if (seconds > 0 && seconds < 60) return "<1m";
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    return `${(seconds / 3600).toFixed(1).replace(".0", "")}h`;
  }

  function isToday(dateText) {
    const date = new Date(dateText);
    const today = new Date();

    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  }

  function getLocalDateKey(dateText) {
    const date = new Date(dateText);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    // El input type="date" utiliza el formato AAAA-MM-DD.
    return `${year}-${month}-${day}`;
  }

  function fillProjectSelect(select, selectedProjectId = "") {
    select.innerHTML = "";
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = projects.length > 0 ? "Selecciona un proyecto" : "Primero crea un proyecto";
    select.appendChild(emptyOption);

    projects.forEach((project) => {
      const option = document.createElement("option");
      option.value = project.id;
      option.textContent = project.name;
      select.appendChild(option);
    });

    const projectStillExists = projects.some((project) => project.id === selectedProjectId);
    select.value = projectStillExists ? selectedProjectId : "";
  }

  function fillTaskSelect(projectSelect, taskSelect, selectedTaskId = "") {
    taskSelect.innerHTML = "";
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "Sin tarea concreta";
    taskSelect.appendChild(emptyOption);

    const project = findProject(projectSelect.value);
    if (!project) return;

    project.tasks.forEach((task) => {
      const option = document.createElement("option");
      option.value = task.id;
      option.textContent = task.name;
      taskSelect.appendChild(option);
    });

    const taskStillExists = project.tasks.some((task) => task.id === selectedTaskId);
    taskSelect.value = taskStillExists ? selectedTaskId : "";
  }

  function renderProjectSelectors(preferredProjectId = elements.projectInput.value) {
    const currentTaskId = elements.taskInput.value;
    const manualProjectId = elements.manualProject.value;
    const manualTaskId = elements.manualTask.value;

    fillProjectSelect(elements.projectInput, preferredProjectId);
    fillTaskSelect(elements.projectInput, elements.taskInput, currentTaskId);
    fillProjectSelect(elements.compactProjectInput, elements.projectInput.value);
    fillTaskSelect(elements.compactProjectInput, elements.compactTaskInput, currentTaskId);
    fillProjectSelect(elements.manualProject, manualProjectId || preferredProjectId);
    fillTaskSelect(elements.manualProject, elements.manualTask, manualTaskId);
    notifyWorldDataChanged();
  }

  function createProject(event) {
    event.preventDefault();
    const name = elements.newProjectName.value.trim();
    const repeatedProject = projects.some((project) => {
      return project.name.toLowerCase() === name.toLowerCase();
    });

    if (!name || repeatedProject) {
      elements.newProjectName.classList.add("is-invalid");
      return;
    }

    const project = {
      id: createId("project"),
      name,
      tasks: [],
      createdAt: new Date().toISOString(),
    };

    projects.push(project);
    saveProjects();
    elements.projectForm.reset();
    elements.newProjectName.classList.remove("is-invalid");
    renderProjectSelectors(project.id);
    renderProjectsManager();
  }

  function createTask(event, projectId, input) {
    event.preventDefault();
    const project = findProject(projectId);
    const name = input.value.trim();
    const repeatedTask = project?.tasks.some((task) => {
      return task.name.toLowerCase() === name.toLowerCase();
    });

    if (!project || !name || repeatedTask) {
      input.classList.add("is-invalid");
      return;
    }

    project.tasks.push({ id: createId("task"), name });
    saveProjects();
    renderProjectSelectors(projectId);
    renderProjectsManager();
  }

  function deleteProject(projectId) {
    const project = findProject(projectId);
    if (!project || !window.confirm(`¿Eliminar el proyecto "${project.name}" del catálogo?`)) return;

    projects = projects.filter((item) => item.id !== projectId);
    saveProjects();
    renderProjectSelectors();
    renderProjectsManager();
  }

  function deleteTask(projectId, taskId) {
    const project = findProject(projectId);
    const task = findTask(project, taskId);
    if (!project || !task || !window.confirm(`¿Eliminar la tarea "${task.name}"?`)) return;

    project.tasks = project.tasks.filter((item) => item.id !== taskId);
    saveProjects();
    renderProjectSelectors(projectId);
    renderProjectsManager();
  }

  function renderProjectsManager() {
    elements.projectsList.innerHTML = "";
    elements.projectsEmptyMessage.classList.toggle("d-none", projects.length > 0);

    projects.forEach((project) => {
      const item = document.createElement("div");
      const header = document.createElement("div");
      const name = document.createElement("strong");
      const deleteProjectButton = document.createElement("button");
      const tasksArea = document.createElement("div");
      const tasksList = document.createElement("div");
      const taskForm = document.createElement("form");
      const taskInput = document.createElement("input");
      const addTaskButton = document.createElement("button");

      item.className = "list-group-item project-item";
      header.className = "d-flex justify-content-between align-items-center gap-3";
      deleteProjectButton.className = "btn btn-outline-danger btn-sm";
      deleteProjectButton.type = "button";
      deleteProjectButton.textContent = "Eliminar proyecto";
      tasksArea.className = "project-item__tasks";
      taskForm.className = "d-flex flex-column flex-sm-row gap-2 mt-2";
      taskInput.className = "form-control form-control-sm";
      taskInput.type = "text";
      taskInput.placeholder = "Nueva tarea";
      taskInput.required = true;
      addTaskButton.className = "btn btn-outline-success btn-sm";
      addTaskButton.type = "submit";
      addTaskButton.textContent = "Añadir tarea";
      name.textContent = project.name;

      project.tasks.forEach((task) => {
        const taskRow = document.createElement("div");
        const taskName = document.createElement("span");
        const deleteTaskButton = document.createElement("button");

        taskRow.className = "project-task";
        taskName.textContent = task.name;
        deleteTaskButton.className = "btn btn-link text-danger btn-sm p-0";
        deleteTaskButton.type = "button";
        deleteTaskButton.textContent = "Eliminar";
        deleteTaskButton.addEventListener("click", () => deleteTask(project.id, task.id));
        taskRow.append(taskName, deleteTaskButton);
        tasksList.appendChild(taskRow);
      });

      if (project.tasks.length === 0) {
        const noTasks = document.createElement("p");
        noTasks.className = "text-secondary small mb-2";
        noTasks.textContent = "Este proyecto todavía no tiene tareas.";
        tasksList.appendChild(noTasks);
      }

      deleteProjectButton.addEventListener("click", () => deleteProject(project.id));
      taskForm.addEventListener("submit", (event) => createTask(event, project.id, taskInput));
      header.append(name, deleteProjectButton);
      taskForm.append(taskInput, addTaskButton);
      tasksArea.append(tasksList, taskForm);
      item.append(header, tasksArea);
      elements.projectsList.appendChild(item);
    });
  }

  function startOfDay(dateText) {
    const date = new Date(dateText);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function addDays(dateText, numberOfDays) {
    const date = new Date(dateText);
    date.setDate(date.getDate() + numberOfDays);
    return date;
  }

  function startOfWeek(dateText) {
    const date = startOfDay(dateText);
    const daysFromMonday = date.getDay() === 0 ? 6 : date.getDay() - 1;
    return addDays(date, -daysFromMonday);
  }

  function formatShortDuration(seconds) {
    if (seconds > 0 && seconds < 60) {
      return `${Math.round(seconds)} s`;
    }

    if (seconds < 3600) {
      return `${Math.round(seconds / 60)} min`;
    }

    return `${(seconds / 3600).toFixed(1).replace(".0", "")} h`;
  }

  function createStatsBuckets(range) {
    const today = startOfDay(new Date());
    const buckets = [];
    let numberOfBuckets = 7;

    if (range === "weeks") numberOfBuckets = 8;
    if (range === "months") numberOfBuckets = 12;
    if (range === "years") numberOfBuckets = 5;

    for (let index = numberOfBuckets - 1; index >= 0; index -= 1) {
      let start;
      let end;
      let label;

      if (range === "days") {
        start = addDays(today, -index);
        end = addDays(start, 1);
        label = start.toLocaleDateString("es-ES", { weekday: "short", day: "numeric" });
      }

      if (range === "weeks") {
        const currentWeek = startOfWeek(today);
        start = addDays(currentWeek, -index * 7);
        end = addDays(start, 7);
        label = start.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
      }

      if (range === "months") {
        start = new Date(today.getFullYear(), today.getMonth() - index, 1);
        end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
        label = start.toLocaleDateString("es-ES", { month: "short", year: "2-digit" });
      }

      if (range === "years") {
        start = new Date(today.getFullYear() - index, 0, 1);
        end = new Date(start.getFullYear() + 1, 0, 1);
        label = String(start.getFullYear());
      }

      // reduce recorre las sesiones y suma solo las que pertenecen a este periodo.
      const seconds = studySessions.reduce((total, session) => {
        const sessionDate = new Date(session.startedAt);
        const belongsToBucket = sessionDate >= start && sessionDate < end;
        return belongsToBucket ? total + session.durationSeconds : total;
      }, 0);

      buckets.push({ label, seconds });
    }

    return buckets;
  }

  function drawStatsChart(buckets) {
    const canvas = elements.statsCanvas;
    const context = canvas.getContext("2d");
    const pixelRatio = window.devicePixelRatio || 1;
    const width = Math.max(canvas.clientWidth, 320);
    const height = canvas.clientHeight;

    // El Canvas necesita tamaño interno y tamaño visual para verse nítido.
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    const margins = { top: 32, right: 12, bottom: 50, left: 48 };
    const chartWidth = width - margins.left - margins.right;
    const chartHeight = height - margins.top - margins.bottom;
    const maximumSeconds = Math.max(...buckets.map((bucket) => bucket.seconds), 60);
    const gridSteps = 4;

    context.font = "12px system-ui, sans-serif";
    context.fillStyle = "#69736c";
    context.strokeStyle = "#d9dfda";
    context.lineWidth = 1;

    for (let step = 0; step <= gridSteps; step += 1) {
      const y = margins.top + (chartHeight / gridSteps) * step;
      const value = maximumSeconds * (1 - step / gridSteps);

      context.beginPath();
      context.moveTo(margins.left, y);
      context.lineTo(width - margins.right, y);
      context.stroke();
      context.textAlign = "right";
      context.fillText(formatShortDuration(value), margins.left - 8, y + 4);
    }

    const slotWidth = chartWidth / buckets.length;
    const barWidth = Math.min(48, slotWidth * 0.62);
    const bestValue = Math.max(...buckets.map((bucket) => bucket.seconds));
    const showEveryLabel = width >= 760 || buckets.length <= 8;

    buckets.forEach((bucket, index) => {
      const barHeight = (bucket.seconds / maximumSeconds) * chartHeight;
      const visibleBarHeight = bucket.seconds > 0 ? Math.max(barHeight, 3) : 0;
      const x = margins.left + slotWidth * index + (slotWidth - barWidth) / 2;
      const y = margins.top + chartHeight - visibleBarHeight;

      context.fillStyle = bucket.seconds === bestValue && bestValue > 0 ? "#e56f51" : "#286443";
      context.fillRect(x, y, barWidth, visibleBarHeight);

      context.fillStyle = "#69736c";
      context.textAlign = "center";
      if (showEveryLabel || index % 2 === 0 || index === buckets.length - 1) {
        context.fillText(bucket.label, x + barWidth / 2, height - 20);
      }

      if (bucket.seconds > 0 && buckets.length <= 8) {
        context.fillStyle = "#18201b";
        context.fillText(formatShortDuration(bucket.seconds), x + barWidth / 2, y - 8);
      }
    });
  }

  function renderStats() {
    const buckets = createStatsBuckets(currentStatsRange);
    const totalSeconds = buckets.reduce((total, bucket) => total + bucket.seconds, 0);
    const averageSeconds = totalSeconds / buckets.length;
    const bestBucket = buckets.reduce((best, bucket) => {
      return bucket.seconds > best.seconds ? bucket : best;
    });
    const [title, description] = STATS_TEXT[currentStatsRange];

    elements.statsChartTitle.textContent = title;
    elements.statsChartDescription.textContent = description;
    elements.statsTotal.textContent = formatStudyDuration(totalSeconds);
    elements.statsAverage.textContent = formatStudyDuration(averageSeconds);
    elements.statsBest.textContent = bestBucket.seconds > 0
      ? `${bestBucket.label}: ${formatShortDuration(bestBucket.seconds)}`
      : "Sin datos";
    elements.statsEmptyMessage.classList.toggle("d-none", totalSeconds > 0);

    drawStatsChart(buckets);
  }

  function changeStatsRange(range) {
    currentStatsRange = range;

    elements.statsRangeButtons.forEach((button) => {
      const isSelected = button.dataset.statsRange === range;
      button.classList.toggle("active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    renderStats();
  }

  function getProjectRangeDates(range) {
    const today = startOfDay(new Date());

    if (range === "week") {
      const start = startOfWeek(today);
      return { start, end: addDays(start, 7) };
    }

    if (range === "month") {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      return { start, end: new Date(today.getFullYear(), today.getMonth() + 1, 1) };
    }

    if (range === "year") {
      const start = new Date(today.getFullYear(), 0, 1);
      return { start, end: new Date(today.getFullYear() + 1, 0, 1) };
    }

    return { start: null, end: null };
  }

  function getProjectStatsData() {
    const { start, end } = getProjectRangeDates(currentProjectRange);
    const projectMap = new Map();

    const periodSessions = studySessions.filter((session) => {
      if (!start || !end) return true;
      const sessionDate = new Date(session.startedAt);
      return sessionDate >= start && sessionDate < end;
    });

    // Map relaciona una clave única con los totales que vamos acumulando.
    periodSessions.forEach((session) => {
      const projectKey = session.projectId || `legacy-project-${session.project}`;
      const taskKey = session.taskId || `legacy-task-${session.task || "none"}`;

      if (!projectMap.has(projectKey)) {
        projectMap.set(projectKey, {
          key: projectKey,
          name: session.project || "Proyecto sin nombre",
          seconds: 0,
          sessions: 0,
          tasks: new Map(),
        });
      }

      const projectData = projectMap.get(projectKey);
      projectData.seconds += session.durationSeconds;
      projectData.sessions += 1;

      if (!projectData.tasks.has(taskKey)) {
        projectData.tasks.set(taskKey, {
          name: session.task || "Sin tarea concreta",
          seconds: 0,
          sessions: 0,
        });
      }

      const taskData = projectData.tasks.get(taskKey);
      taskData.seconds += session.durationSeconds;
      taskData.sessions += 1;
    });

    const projectStats = Array.from(projectMap.values())
      .map((project) => ({
        ...project,
        tasks: Array.from(project.tasks.values()).sort((a, b) => b.seconds - a.seconds),
      }))
      .sort((a, b) => b.seconds - a.seconds);

    return {
      projects: projectStats,
      sessions: periodSessions.length,
      seconds: periodSessions.reduce((total, session) => total + session.durationSeconds, 0),
    };
  }

  function createPercentageBar(percentage) {
    const progress = document.createElement("div");
    const bar = document.createElement("div");

    progress.className = "project-stat-progress";
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-label", `${percentage}% del tiempo`);
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    progress.setAttribute("aria-valuenow", String(percentage));
    bar.className = "project-stat-progress__bar";
    bar.style.width = `${percentage}%`;
    progress.appendChild(bar);

    return progress;
  }

  function renderProjectTaskDetail(project) {
    elements.projectTaskTitle.textContent = project.name;
    elements.projectTaskSummary.textContent = `${formatStudyDuration(project.seconds)} en ${formatSessionCount(project.sessions)}`;
    elements.projectTaskList.innerHTML = "";
    elements.projectTaskDetail.classList.remove("d-none");

    project.tasks.forEach((task) => {
      const row = document.createElement("div");
      const header = document.createElement("div");
      const name = document.createElement("span");
      const duration = document.createElement("strong");
      const percentage = project.seconds === 0 ? 0 : Math.round((task.seconds / project.seconds) * 100);

      row.className = "task-stat-row";
      header.className = "d-flex justify-content-between gap-3 small mb-2";
      name.textContent = task.name;
      duration.textContent = formatStudyDuration(task.seconds);
      header.append(name, duration);
      row.append(header, createPercentageBar(percentage));
      elements.projectTaskList.appendChild(row);
    });
  }

  function renderProjectStats() {
    const data = getProjectStatsData();
    const selectedProjectExists = data.projects.some((project) => {
      return project.key === selectedProjectStatsKey;
    });

    if (!selectedProjectExists) {
      selectedProjectStatsKey = data.projects[0]?.key || "";
    }

    elements.projectStatsTotal.textContent = formatStudyDuration(data.seconds);
    elements.projectStatsCount.textContent = data.projects.length;
    elements.projectStatsSessions.textContent = data.sessions;
    elements.projectStatsList.innerHTML = "";
    elements.projectStatsEmpty.classList.toggle("d-none", data.projects.length > 0);

    data.projects.forEach((project) => {
      const button = document.createElement("button");
      const header = document.createElement("div");
      const name = document.createElement("strong");
      const duration = document.createElement("strong");
      const details = document.createElement("div");
      const percentage = data.seconds === 0 ? 0 : Math.round((project.seconds / data.seconds) * 100);

      button.className = "list-group-item list-group-item-action";
      button.type = "button";
      button.classList.toggle("is-selected", project.key === selectedProjectStatsKey);
      button.setAttribute("aria-pressed", String(project.key === selectedProjectStatsKey));
      header.className = "d-flex justify-content-between gap-3 mb-1";
      details.className = "d-flex justify-content-between gap-3 text-secondary small mb-2";
      name.textContent = project.name;
      duration.textContent = formatStudyDuration(project.seconds);
      details.textContent = `${formatSessionCount(project.sessions)} · ${percentage}% del tiempo`;

      button.addEventListener("click", () => {
        selectedProjectStatsKey = project.key;
        renderProjectStats();
      });

      header.append(name, duration);
      button.append(header, details, createPercentageBar(percentage));
      elements.projectStatsList.appendChild(button);
    });

    const selectedProject = data.projects.find((project) => {
      return project.key === selectedProjectStatsKey;
    });

    if (selectedProject) {
      renderProjectTaskDetail(selectedProject);
    } else {
      elements.projectTaskDetail.classList.add("d-none");
    }
  }

  function changeProjectRange(range) {
    currentProjectRange = range;
    selectedProjectStatsKey = "";

    elements.projectRangeButtons.forEach((button) => {
      const isSelected = button.dataset.projectRange === range;
      button.classList.toggle("active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    renderProjectStats();
  }

  function getDailyStudyMap() {
    const dailyStudy = new Map();

    studySessions.forEach((session) => {
      const dateKey = getLocalDateKey(session.startedAt);
      const currentSeconds = dailyStudy.get(dateKey) || 0;
      dailyStudy.set(dateKey, currentSeconds + session.durationSeconds);
    });

    return dailyStudy;
  }

  function getStudyLevel(seconds) {
    if (seconds === 0) return 0;
    if (seconds < 1800) return 1;
    if (seconds < 3600) return 2;
    if (seconds < 7200) return 3;
    return 4;
  }

  function calculateStreaks(dailyStudy) {
    const studiedDates = Array.from(dailyStudy.keys()).sort();
    let bestStreak = 0;
    let runningStreak = 0;
    let previousDate = null;

    studiedDates.forEach((dateKey) => {
      const currentDate = new Date(`${dateKey}T00:00:00`);
      const followsPreviousDay = previousDate
        && getLocalDateKey(addDays(previousDate, 1)) === dateKey;

      runningStreak = followsPreviousDay ? runningStreak + 1 : 1;
      bestStreak = Math.max(bestStreak, runningStreak);
      previousDate = currentDate;
    });

    const today = startOfDay(new Date());
    const todayKey = getLocalDateKey(today);
    const yesterday = addDays(today, -1);
    let streakDate = dailyStudy.has(todayKey) ? today : yesterday;
    let currentStreak = 0;

    while (dailyStudy.has(getLocalDateKey(streakDate))) {
      currentStreak += 1;
      streakDate = addDays(streakDate, -1);
    }

    return { currentStreak, bestStreak };
  }

  function openCalendarDay(dateKey) {
    elements.historyDate.value = dateKey;
    renderHistory();
    elements.historyDate.closest("section").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderCalendar() {
    const dailyStudy = getDailyStudyMap();
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const numberOfDays = new Date(year, month + 1, 0).getDate();
    const emptyDaysBeforeMonth = (firstDay.getDay() + 6) % 7;
    const monthEntries = [];

    for (let day = 1; day <= numberOfDays; day += 1) {
      const date = new Date(year, month, day);
      const dateKey = getLocalDateKey(date);
      monthEntries.push({ date, dateKey, seconds: dailyStudy.get(dateKey) || 0 });
    }

    const studiedMonthEntries = monthEntries.filter((entry) => entry.seconds > 0);
    const monthSeconds = monthEntries.reduce((total, entry) => total + entry.seconds, 0);
    const bestDay = studiedMonthEntries.reduce((best, entry) => {
      return !best || entry.seconds > best.seconds ? entry : best;
    }, null);
    const streaks = calculateStreaks(dailyStudy);
    const todayKey = getLocalDateKey(new Date());

    elements.calendarMonthLabel.textContent = firstDay.toLocaleDateString("es-ES", {
      month: "long",
      year: "numeric",
    });
    elements.calendarMonthTotal.textContent = formatStudyDuration(monthSeconds);
    elements.calendarStudyDays.textContent = studiedMonthEntries.length;
    elements.calendarBestDay.textContent = bestDay
      ? `${bestDay.date.toLocaleDateString("es-ES", { day: "numeric", month: "short" })} · ${formatShortDuration(bestDay.seconds)}`
      : "Sin datos";
    elements.calendarCurrentStreak.textContent = formatDayCount(streaks.currentStreak);
    elements.calendarBestStreak.textContent = formatDayCount(streaks.bestStreak);
    elements.studyCalendar.innerHTML = "";

    for (let index = 0; index < emptyDaysBeforeMonth; index += 1) {
      const emptyCell = document.createElement("div");
      emptyCell.className = "calendar-empty";
      emptyCell.setAttribute("aria-hidden", "true");
      elements.studyCalendar.appendChild(emptyCell);
    }

    monthEntries.forEach((entry) => {
      const button = document.createElement("button");
      const dayNumber = document.createElement("span");
      const duration = document.createElement("span");
      const level = getStudyLevel(entry.seconds);
      const readableDate = entry.date.toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });

      button.className = `calendar-day calendar-level-${level}`;
      button.type = "button";
      button.dataset.date = entry.dateKey;
      button.setAttribute("role", "gridcell");
      button.setAttribute("aria-label", `${readableDate}: ${formatStudyDuration(entry.seconds)}`);
      button.classList.toggle("is-today", entry.dateKey === todayKey);
      button.classList.toggle("is-best-day", bestDay?.dateKey === entry.dateKey);
      dayNumber.className = "calendar-day__number";
      duration.className = "calendar-day__duration";
      dayNumber.textContent = entry.date.getDate();
      duration.textContent = entry.seconds > 0 ? formatCompactDuration(entry.seconds) : "";
      button.addEventListener("click", () => openCalendarDay(entry.dateKey));
      button.append(dayNumber, duration);
      elements.studyCalendar.appendChild(button);
    });
  }

  function changeCalendarMonth(numberOfMonths) {
    currentCalendarDate = new Date(
      currentCalendarDate.getFullYear(),
      currentCalendarDate.getMonth() + numberOfMonths,
      1,
    );
    renderCalendar();
  }

  function renderTimer() {
    const formattedTime = formatTime(remainingSeconds);
    const remainingRatio = totalSeconds === 0 ? 0 : remainingSeconds / totalSeconds;

    elements.time.textContent = formattedTime;
    elements.time.dateTime = `PT${remainingSeconds}S`;
    elements.compactTime.textContent = formattedTime;
    elements.compactTime.dateTime = `PT${remainingSeconds}S`;
    elements.progress.style.strokeDashoffset = circleLength * (1 - remainingRatio);
    document.title = `${formattedTime} | Alfie`;
  }

  function hasActiveFocusSession() {
    return currentMode === "focus" && sessionIsActive;
  }

  function updateSessionControls() {
    const hasActiveSession = hasActiveFocusSession();

    elements.saveSessionButton.disabled = !hasActiveSession;
    elements.projectInput.disabled = hasActiveSession;
    elements.taskInput.disabled = hasActiveSession;
    elements.compactProjectInput.disabled = hasActiveSession;
    elements.compactTaskInput.disabled = hasActiveSession;
    elements.compactSaveSessionButton.disabled = !hasActiveSession;

    elements.modeButtons.forEach((button) => {
      const shouldBlockButton = hasActiveSession && button.dataset.mode !== currentMode;

      button.disabled = shouldBlockButton;
      button.classList.toggle("disabled", shouldBlockButton);
      button.setAttribute("aria-disabled", String(shouldBlockButton));
    });
  }

  function setStatus(status) {
    const statusContent = {
      ready: ["Preparado", "Iniciar"],
      running: ["En marcha", "Pausar"],
      paused: ["En pausa", "Continuar"],
      finished: ["Sesión terminada", "Empezar de nuevo"],
    };

    const [statusText, buttonText] = statusContent[status];
    elements.status.textContent = statusText;
    elements.toggleButton.textContent = buttonText;
    elements.compactStatus.textContent = statusText;
    elements.compactToggleButton.textContent = buttonText;
  }

  function openSessionCheckpoint() {
    pendingCheckpointElapsed = nextCheckpointElapsed;
    checkpointOpenedAt = Date.now();
    showCheckpointPanel({
      state: "pending",
      title: "¿Sigues estudiando?",
      description: "Control breve de la sesión larga.",
      continueText: "Sigo estudiando",
      pauseText: "Pausar aquí",
    });
    playCheckpointSound();
    persistActiveSession(true);
  }

  function confirmSessionCheckpoint() {
    if (checkpointPanelState !== "pending") return;

    pendingCheckpointElapsed = null;
    checkpointOpenedAt = null;
    nextCheckpointElapsed = sessionSafety.getNextCheckpointElapsed(getElapsedFocusSeconds());
    hideCheckpointPanel();
    persistActiveSession(true);
  }

  function pauseAtSessionCheckpoint(automatically = false) {
    if (pendingCheckpointElapsed === null) return;

    const checkpointElapsed = pendingCheckpointElapsed;
    window.clearInterval(timerId);
    timerId = null;
    endsAt = null;
    remainingSeconds = sessionSafety.getRemainingAtCheckpoint(totalSeconds, checkpointElapsed);
    pendingCheckpointElapsed = null;
    checkpointOpenedAt = null;
    nextCheckpointElapsed = sessionSafety.getNextCheckpointElapsed(checkpointElapsed);
    renderTimer();
    setStatus("paused");

    if (automatically) {
      showCheckpointPanel({
        state: "paused",
        title: "Sesión pausada por seguridad",
        description: `Alfie dejó de contar en ${formatCompactDuration(checkpointElapsed)}.`,
        showActions: false,
      });
    } else {
      hideCheckpointPanel();
    }

    persistActiveSession(true);
  }

  function checkSessionCheckpoint() {
    if (!usesSessionCheckpoints() || !timerId || remainingSeconds === 0) return;

    if (pendingCheckpointElapsed !== null) {
      const graceHasEnded = Date.now() - checkpointOpenedAt
        >= sessionSafety.CHECKPOINT_GRACE_SECONDS * 1000;
      if (graceHasEnded) pauseAtSessionCheckpoint(true);
      return;
    }

    if (nextCheckpointElapsed === null) {
      nextCheckpointElapsed = sessionSafety.getNextCheckpointElapsed(getElapsedFocusSeconds());
    }

    if (getElapsedFocusSeconds() >= nextCheckpointElapsed) {
      openSessionCheckpoint();
    }
  }

  function handleCheckpointContinue() {
    if (checkpointPanelState === "pending") {
      confirmSessionCheckpoint();
      return;
    }

    if (checkpointPanelState === "paused" && !timerId) {
      hideCheckpointPanel();
      startTimer();
    }
  }

  function handleCheckpointPause() {
    if (checkpointPanelState === "pending") {
      pauseAtSessionCheckpoint();
      return;
    }

    if (checkpointPanelState === "paused") {
      finishAndSaveSession();
    }
  }

  function startTimer() {
    if (currentMode === "focus" && !validateStudyForm()) {
      return;
    }

    if (currentMode === "focus" && !sessionIsActive) {
      const project = findProject(elements.projectInput.value);
      const task = findTask(project, elements.taskInput.value);

      sessionIsActive = true;
      sessionStartedAt = new Date();
      activeSessionProjectId = project.id;
      activeSessionTaskId = task?.id || "";
      activeSessionProject = project.name;
      activeSessionTask = task?.name || "";
      initializeCheckpointSchedule();
      updateSessionControls();
    }

    if (checkpointPanelState === "paused") hideCheckpointPanel();

    // Preparamos el audio durante el clic del usuario. Algunos navegadores
    // bloquean sonidos si la página no ha recibido antes una interacción.
    prepareCompletionSound();

    // Guardar la hora exacta de finalización evita que el reloj pierda tiempo
    // cuando el navegador ralentiza la pestaña en segundo plano.
    endsAt = Date.now() + remainingSeconds * 1000;
    timerId = window.setInterval(updateRemainingTime, 250);
    setStatus("running");
    persistActiveSession(true);
  }

  function updateRemainingTime() {
    const millisecondsLeft = endsAt - Date.now();
    remainingSeconds = Math.max(0, Math.ceil(millisecondsLeft / 1000));
    renderTimer();

    if (remainingSeconds === 0) {
      finishTimer();
      return;
    }

    checkSessionCheckpoint();
    persistActiveSession();
  }

  function pauseTimer() {
    window.clearInterval(timerId);
    timerId = null;
    endsAt = null;
    if (pendingCheckpointElapsed !== null) {
      pendingCheckpointElapsed = null;
      checkpointOpenedAt = null;
      nextCheckpointElapsed = sessionSafety.getNextCheckpointElapsed(getElapsedFocusSeconds());
    }
    hideCheckpointPanel();
    setStatus("paused");
    persistActiveSession(true);
  }

  function resetTimer() {
    window.clearInterval(timerId);
    timerId = null;
    endsAt = null;
    sessionIsActive = false;
    sessionStartedAt = null;
    activeSessionProject = "";
    activeSessionTask = "";
    activeSessionProjectId = "";
    activeSessionTaskId = "";
    nextCheckpointElapsed = null;
    pendingCheckpointElapsed = null;
    checkpointOpenedAt = null;
    hideCheckpointPanel();
    clearActiveSessionStorage();
    totalSeconds = settings[currentMode] * 60;
    remainingSeconds = totalSeconds;
    setStatus("ready");
    renderTimer();
    updateSessionControls();
  }

  function finishTimer() {
    window.clearInterval(timerId);
    timerId = null;
    endsAt = null;
    hideCheckpointPanel();
    saveFocusSession(totalSeconds);
    setStatus("finished");
    updateSessionControls();
    playCompletionSound();
  }

  function finishAndSaveSession() {
    if (!hasActiveFocusSession()) {
      return;
    }

    const studiedSeconds = pendingCheckpointElapsed === null
      ? totalSeconds - remainingSeconds
      : pendingCheckpointElapsed;

    window.clearInterval(timerId);
    timerId = null;
    endsAt = null;
    pendingCheckpointElapsed = null;
    checkpointOpenedAt = null;
    hideCheckpointPanel();
    remainingSeconds = 0;
    renderTimer();
    saveFocusSession(studiedSeconds);
    setStatus("finished");
    updateSessionControls();
  }

  function toggleTimer() {
    if (timerId) {
      pauseTimer();
      return;
    }

    if (remainingSeconds === 0) {
      resetTimer();
    }

    startTimer();
  }

  function changeMode(mode) {
    if (hasActiveFocusSession()) {
      return;
    }

    currentMode = mode;
    elements.label.textContent = MODE_LABELS[mode];

    elements.modeButtons.forEach((button) => {
      const isSelected = button.dataset.mode === mode;

      button.classList.toggle("active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    resetTimer();
  }

  function getAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;

    if (!audioContext) audioContext = new AudioContext();
    return audioContext;
  }

  function prepareCompletionSound() {
    if (!settings.soundEnabled) return;

    const context = getAudioContext();
    if (context?.state === "suspended") context.resume().catch(() => {});
  }

  function playCheckpointSound() {
    if (!settings.soundEnabled || settings.soundVolume <= 0) return;

    const context = getAudioContext();
    if (!context) return;
    if (context.state === "suspended") context.resume().catch(() => {});

    // Un control de continuidad usa una sola nota corta. El final de sesión
    // mantiene las tres notas para que ambos avisos sean fáciles de distinguir.
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startsAt = context.currentTime;
    const endsAt = startsAt + 0.18;
    const volume = Math.min(1, Math.max(0, settings.soundVolume / 100)) * 0.08;

    oscillator.type = "sine";
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, startsAt);
    gain.gain.exponentialRampToValueAtTime(volume, startsAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, endsAt);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startsAt);
    oscillator.stop(endsAt);
  }

  function playCompletionSound(useFormValues = false) {
    // El botón Probar utiliza los valores que se ven en el formulario aunque
    // todavía no se haya pulsado Guardar.
    const soundEnabled = useFormValues ? true : settings.soundEnabled;
    const volume = useFormValues ? Number(elements.soundVolume.value) : settings.soundVolume;

    if (!soundEnabled || volume <= 0) return;

    const context = getAudioContext();
    if (!context) return;

    if (context.state === "suspended") context.resume().catch(() => {});

    // Cada número representa la frecuencia de una nota. Las tres notas forman
    // un aviso breve y agradable sin necesitar un archivo MP3 externo.
    const notes = [659, 784, 988];
    const baseVolume = Math.min(1, Math.max(0, volume / 100)) * 0.22;

    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const startsAt = context.currentTime + index * 0.18;
      const endsAt = startsAt + 0.32;

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, startsAt);
      gain.gain.exponentialRampToValueAtTime(baseVolume, startsAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, endsAt);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startsAt);
      oscillator.stop(endsAt);
    });
  }

  function validateStudyForm() {
    const project = findProject(elements.projectInput.value);

    elements.projectInput.classList.toggle("is-invalid", !project);

    if (!project) {
      elements.projectInput.focus();
      return false;
    }

    return true;
  }

  function saveFocusSession(durationSeconds) {
    if (currentMode !== "focus" || !sessionStartedAt) {
      return;
    }

    const safeDurationSeconds = Math.max(1, durationSeconds);

    const session = {
      id: Date.now(),
      mode: currentMode,
      projectId: activeSessionProjectId,
      taskId: activeSessionTaskId,
      project: activeSessionProject,
      task: activeSessionTask,
      startedAt: sessionStartedAt.toISOString(),
      endedAt: new Date().toISOString(),
      durationSeconds: safeDurationSeconds,
      notes: elements.sessionNotes.value.trim(),
    };

    studySessions.push(session);
    sessionIsActive = false;
    sessionStartedAt = null;
    activeSessionProject = "";
    activeSessionTask = "";
    activeSessionProjectId = "";
    activeSessionTaskId = "";
    nextCheckpointElapsed = null;
    pendingCheckpointElapsed = null;
    checkpointOpenedAt = null;
    hideCheckpointPanel();
    clearActiveSessionStorage();
    elements.sessionNotes.value = "";
    saveStudySessions();
    renderTodayStats();
    renderHistory();
    renderStats();
    renderProjectStats();
    renderCalendar();
  }

  function openManualSession() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    elements.manualSessionForm.reset();
    elements.manualDate.value = elements.historyDate.value || getLocalDateKey(now);
    elements.manualStartTime.value = `${hours}:${minutes}`;
    elements.manualSessionError.classList.add("d-none");
    fillProjectSelect(elements.manualProject, elements.projectInput.value);
    fillTaskSelect(elements.manualProject, elements.manualTask);
  }

  function saveManualSession(event) {
    event.preventDefault();
    const formData = new FormData(elements.manualSessionForm);
    const project = findProject(formData.get("projectId"));
    const task = findTask(project, formData.get("taskId"));
    const hours = Number(formData.get("hours"));
    const minutes = Number(formData.get("minutes"));
    const durationSeconds = hours * 3600 + minutes * 60;
    const startedAt = new Date(`${formData.get("date")}T${formData.get("startTime")}:00`);

    if (!project || durationSeconds <= 0 || Number.isNaN(startedAt.getTime())) {
      elements.manualSessionError.textContent = "Selecciona un proyecto y escribe una duración mayor que cero.";
      elements.manualSessionError.classList.remove("d-none");
      return;
    }

    const endedAt = new Date(startedAt.getTime() + durationSeconds * 1000);
    const session = {
      id: Date.now(),
      mode: "focus",
      projectId: project.id,
      taskId: task?.id || "",
      project: project.name,
      task: task?.name || "",
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds,
      notes: String(formData.get("notes") || "").trim(),
      createdManually: true,
    };

    studySessions.push(session);
    saveStudySessions();
    elements.historyDate.value = formData.get("date");
    renderTodayStats();
    renderHistory();
    renderStats();
    renderProjectStats();
    renderCalendar();
    manualSessionModal.hide();
  }

  function deleteStudySession(sessionId) {
    const session = studySessions.find((item) => item.id === sessionId);
    if (!session || !window.confirm("¿Eliminar esta sesión y descontarla de las estadísticas?")) return;

    studySessions = studySessions.filter((item) => item.id !== sessionId);
    saveStudySessions();
    renderTodayStats();
    renderHistory();
    renderStats();
    renderProjectStats();
    renderCalendar();
  }

  function createSessionListItem(session, allowDelete = false) {
    const item = document.createElement("li");
    const row = document.createElement("div");
    const textColumn = document.createElement("div");
    const project = document.createElement("strong");
    const task = document.createElement("div");
    const notes = document.createElement("p");
    const timeColumn = document.createElement("div");
    const duration = document.createElement("div");
    const hours = document.createElement("div");

    item.className = "list-group-item";
    row.className = "d-flex flex-column flex-sm-row justify-content-between gap-2";
    task.className = "session-task";
    notes.className = "session-notes mb-0 mt-2";
    timeColumn.className = "text-sm-end text-secondary small";

    // textContent pinta el texto como contenido seguro, aunque lo haya escrito el usuario.
    project.textContent = session.project;
    task.textContent = session.task || "Sin tarea concreta";
    notes.textContent = session.notes || "";
    duration.textContent = formatStudyDuration(session.durationSeconds);
    hours.textContent = `${formatClockTime(session.startedAt)} - ${formatClockTime(session.endedAt)}`;

    textColumn.append(project, task);
    if (session.notes) textColumn.appendChild(notes);
    timeColumn.append(duration, hours);

    if (allowDelete) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "btn btn-link text-danger btn-sm p-0 mt-1 session-delete-button";
      deleteButton.type = "button";
      deleteButton.textContent = "Eliminar sesión";
      deleteButton.addEventListener("click", () => deleteStudySession(session.id));
      timeColumn.appendChild(deleteButton);
    }

    row.append(textColumn, timeColumn);
    item.appendChild(row);

    return item;
  }

  function renderTodayStats() {
    const todaySessions = studySessions.filter((session) => isToday(session.startedAt));
    const totalStudySeconds = todaySessions.reduce((total, session) => {
      return total + session.durationSeconds;
    }, 0);

    elements.todayStudyTime.textContent = formatStudyDuration(totalStudySeconds);
    elements.todaySessionCount.textContent = todaySessions.length;
    elements.todaySessionsList.innerHTML = "";
    elements.emptySessionsMessage.classList.toggle("d-none", todaySessions.length > 0);

    todaySessions
      .slice()
      .reverse()
      .forEach((session) => {
        elements.todaySessionsList.appendChild(createSessionListItem(session));
      });
  }

  function renderHistory() {
    const selectedDate = elements.historyDate.value;

    // filter crea un array nuevo solo con las sesiones del día seleccionado.
    const selectedSessions = studySessions.filter((session) => {
      return getLocalDateKey(session.startedAt) === selectedDate;
    });

    // reduce suma la duración de todas las sesiones filtradas.
    const totalStudySeconds = selectedSessions.reduce((total, session) => {
      return total + session.durationSeconds;
    }, 0);

    elements.historyStudyTime.textContent = formatStudyDuration(totalStudySeconds);
    elements.historySessionCount.textContent = selectedSessions.length;
    elements.historySessionsList.innerHTML = "";
    elements.historyEmptyMessage.classList.toggle("d-none", selectedSessions.length > 0);

    selectedSessions
      .slice()
      .reverse()
      .forEach((session) => {
        elements.historySessionsList.appendChild(createSessionListItem(session, true));
      });
  }

  function openSettings() {
    elements.settingsForm.elements.focus.value = settings.focus;
    elements.settingsForm.elements.shortBreak.value = settings.shortBreak;
    elements.settingsForm.elements.longBreak.value = settings.longBreak;
    elements.soundEnabled.checked = settings.soundEnabled;
    elements.compactMode.checked = settings.compactMode;
    elements.sessionCheckpoints.checked = settings.sessionCheckpoints;
    elements.soundVolume.value = settings.soundVolume;
    renderSoundSettings();
    elements.dataBackupStatus.classList.add("d-none");
  }

  function showBackupStatus(message, type) {
    elements.dataBackupStatus.textContent = message;
    elements.dataBackupStatus.className = `alert alert-${type} mt-3 mb-0`;
  }

  function exportData() {
    const backup = {
      app: "Alfie Pomodoro Timer",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      projects,
      sessions: studySessions,
    };

    // Blob crea un archivo en memoria y URL.createObjectURL permite descargarlo.
    const fileContent = JSON.stringify(backup, null, 2);
    const file = new Blob([fileContent], { type: "application/json" });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = `alfie-copia-${getLocalDateKey(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(downloadUrl);
    showBackupStatus("Copia exportada correctamente.", "success");
  }

  function isValidBackup(backup) {
    const validSettings = backup?.settings && ["focus", "shortBreak", "longBreak"].every((key) => {
      const value = Number(backup.settings[key]);
      return Number.isFinite(value) && value > 0 && value <= SETTINGS_LIMITS[key];
    });
    const validProjects = Array.isArray(backup?.projects) && backup.projects.every((project) => {
      const validTasks = Array.isArray(project?.tasks) && project.tasks.every((task) => {
        return task && task.id && typeof task.name === "string";
      });
      return project && project.id && typeof project.name === "string" && validTasks;
    });
    const validSessions = Array.isArray(backup?.sessions) && backup.sessions.every((session) => {
      return session && session.id && typeof session.project === "string"
        && Number.isFinite(Number(session.durationSeconds))
        && Number(session.durationSeconds) > 0
        && !Number.isNaN(new Date(session.startedAt).getTime())
        && !Number.isNaN(new Date(session.endedAt).getTime());
    });

    return backup?.app === "Alfie Pomodoro Timer" && validSettings && validProjects && validSessions;
  }

  async function importData(event) {
    const [file] = event.target.files;
    if (!file) return;

    try {
      // file.text devuelve una promesa; await espera a que el navegador lea el archivo.
      const backup = JSON.parse(await file.text());

      if (!isValidBackup(backup)) {
        throw new Error("La copia no tiene el formato esperado.");
      }

      const shouldImport = window.confirm(
        `Esta copia contiene ${backup.sessions.length} sesiones. ¿Reemplazar los datos actuales?`,
      );
      if (!shouldImport) return;

      const importedSettings = normalizeSettings(backup.settings);
      const previousStorage = {
        settings: localStorage.getItem(SETTINGS_STORAGE_KEY),
        projects: localStorage.getItem(PROJECTS_STORAGE_KEY),
        sessions: localStorage.getItem(SESSIONS_STORAGE_KEY),
      };

      // Primero escribimos todo en localStorage. Solo actualizamos la pantalla si
      // las tres operaciones terminan correctamente.
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(importedSettings));
        localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(backup.projects));
        localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(backup.sessions));
      } catch (storageError) {
        Object.entries(previousStorage).forEach(([key, value]) => {
          const storageKey = {
            settings: SETTINGS_STORAGE_KEY,
            projects: PROJECTS_STORAGE_KEY,
            sessions: SESSIONS_STORAGE_KEY,
          }[key];

          if (value === null) localStorage.removeItem(storageKey);
          else localStorage.setItem(storageKey, value);
        });
        throw storageError;
      }

      settings = importedSettings;
      projects = backup.projects;
      studySessions = backup.sessions;
      migrateProjectsFromSessions();
      renderProjectSelectors();
      renderProjectsManager();
      applyCompactMode();
      resetTimer();
      renderTodayStats();
      renderHistory();
      renderStats();
      renderProjectStats();
      renderCalendar();
      // Importar reemplaza la copia local, pero no debe sobrescribir MongoDB
      // hasta que el usuario elija expresamente Guardar o Recuperar.
      notifyWorldDataChanged();
      window.dispatchEvent(new CustomEvent("alfie:backup-imported"));
      showBackupStatus(`Copia importada: ${studySessions.length} sesiones recuperadas.`, "success");
    } catch (error) {
      showBackupStatus(error.message || "No se pudo importar la copia.", "danger");
    } finally {
      // Vaciar el input permite volver a seleccionar el mismo archivo más adelante.
      elements.importDataInput.value = "";
    }
  }

  function saveSettings(event) {
    event.preventDefault();
    const formData = new FormData(elements.settingsForm);
    const activeFocusSession = hasActiveFocusSession();

    settings = normalizeSettings({
      focus: Number(formData.get("focus")),
      shortBreak: Number(formData.get("shortBreak")),
      longBreak: Number(formData.get("longBreak")),
      soundEnabled: formData.has("soundEnabled"),
      soundVolume: Number(formData.get("soundVolume")),
      compactMode: formData.has("compactMode"),
      sessionCheckpoints: formData.has("sessionCheckpoints"),
    });

    // JSON.stringify convierte el objeto en texto para poder guardarlo.
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    notifyStudyDataChanged();
    settingsModal.hide();
    applyCompactMode();
    if (activeFocusSession) {
      if (!usesSessionCheckpoints()) {
        nextCheckpointElapsed = null;
        pendingCheckpointElapsed = null;
        checkpointOpenedAt = null;
        hideCheckpointPanel();
      } else if (nextCheckpointElapsed === null) {
        nextCheckpointElapsed = sessionSafety.getNextCheckpointElapsed(getElapsedFocusSeconds());
      }
      persistActiveSession(true);
      return;
    }
    if (settings.compactMode && currentMode !== "focus") changeMode("focus");
    else resetTimer();
  }

  function applyCompactMode() {
    document.body.classList.toggle("compact-focus-mode", settings.compactMode);
  }

  function renderSoundSettings() {
    elements.soundVolume.disabled = !elements.soundEnabled.checked;
    elements.soundVolumeValue.textContent = `${elements.soundVolume.value}%`;
  }

  elements.toggleButton.addEventListener("click", toggleTimer);
  elements.saveSessionButton.addEventListener("click", finishAndSaveSession);
  elements.resetButton.addEventListener("click", resetTimer);
  elements.compactToggleButton.addEventListener("click", toggleTimer);
  elements.compactSaveSessionButton.addEventListener("click", finishAndSaveSession);
  elements.compactResetButton.addEventListener("click", resetTimer);
  elements.checkpointContinueButtons.forEach((button) => {
    button.addEventListener("click", handleCheckpointContinue);
  });
  elements.checkpointPauseButtons.forEach((button) => {
    button.addEventListener("click", handleCheckpointPause);
  });
  elements.studyForm.addEventListener("submit", (event) => event.preventDefault());
  elements.projectInput.addEventListener("input", validateStudyForm);
  elements.projectInput.addEventListener("change", () => {
    fillTaskSelect(elements.projectInput, elements.taskInput);
    elements.compactProjectInput.value = elements.projectInput.value;
    fillTaskSelect(elements.compactProjectInput, elements.compactTaskInput);
    notifyWorldDataChanged();
  });
  elements.taskInput.addEventListener("change", () => {
    elements.compactTaskInput.value = elements.taskInput.value;
  });
  elements.compactProjectInput.addEventListener("change", () => {
    elements.projectInput.value = elements.compactProjectInput.value;
    fillTaskSelect(elements.projectInput, elements.taskInput);
    fillTaskSelect(elements.compactProjectInput, elements.compactTaskInput);
    elements.projectInput.classList.remove("is-invalid");
    notifyWorldDataChanged();
  });
  elements.compactTaskInput.addEventListener("change", () => {
    elements.taskInput.value = elements.compactTaskInput.value;
  });
  elements.projectForm.addEventListener("submit", createProject);
  elements.manualProject.addEventListener("change", () => {
    fillTaskSelect(elements.manualProject, elements.manualTask);
  });
  elements.openManualSessionButton.addEventListener("click", openManualSession);
  elements.manualSessionForm.addEventListener("submit", saveManualSession);
  elements.openSettingsButton.addEventListener("click", openSettings);
  elements.soundEnabled.addEventListener("change", renderSoundSettings);
  elements.soundVolume.addEventListener("input", renderSoundSettings);
  elements.testSoundButton.addEventListener("click", () => playCompletionSound(true));
  elements.settingsForm.addEventListener("submit", saveSettings);
  elements.exportDataButton.addEventListener("click", exportData);
  elements.importDataInput.addEventListener("change", importData);
  elements.historyDate.addEventListener("change", renderHistory);

  elements.modeButtons.forEach((button) => {
    button.addEventListener("click", () => changeMode(button.dataset.mode));
  });

  elements.statsRangeButtons.forEach((button) => {
    button.addEventListener("click", () => changeStatsRange(button.dataset.statsRange));
  });

  elements.projectRangeButtons.forEach((button) => {
    button.addEventListener("click", () => changeProjectRange(button.dataset.projectRange));
  });

  elements.calendarPrevious.addEventListener("click", () => changeCalendarMonth(-1));
  elements.calendarNext.addEventListener("click", () => changeCalendarMonth(1));

  window.addEventListener("resize", () => {
    // Esperamos un instante para no redibujar muchas veces mientras cambia la ventana.
    window.clearTimeout(statsResizeId);
    statsResizeId = window.setTimeout(renderStats, 120);
  });

  // pagehide también se ejecuta en móvil cuando el navegador aparta o cierra
  // la página. Solo guardamos el estado; nunca mostramos un aviso al usuario.
  window.addEventListener("pagehide", () => persistActiveSession(true));

  document.addEventListener("keydown", (event) => {
    const isUsingControl = ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(
      document.activeElement.tagName,
    );
    const modalIsOpen = Boolean(document.querySelector(".modal.show"));

    if (event.code === "Space" && !isUsingControl && !modalIsOpen) {
      event.preventDefault();
      toggleTimer();
    }
  });

  // El historial muestra hoy al abrir la aplicación.
  applyCompactMode();
  migrateProjectsFromSessions();
  renderProjectSelectors();
  renderProjectsManager();
  elements.historyDate.value = getLocalDateKey(new Date());
  if (!restoreActiveSession()) changeMode(currentMode);
  changeStatsRange(currentStatsRange);
  changeProjectRange(currentProjectRange);
  renderCalendar();
  renderTodayStats();
  renderHistory();
  updateSessionControls();

  // Los otros modulos ya pueden comparar esta copia local con MongoDB.
  document.documentElement.dataset.studyStorageReady = "true";
  window.dispatchEvent(new CustomEvent("alfie:study-ready", { detail: getWorldData() }));
});
