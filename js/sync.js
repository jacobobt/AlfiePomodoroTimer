import {
  downloadStudyData,
  loadSavedSession,
  uploadStudyData,
} from "./api.js?v=4";

const SETTINGS_BASE = "alfie-timer-settings";
const PROJECTS_BASE = "alfie-study-projects";
const SESSIONS_BASE = "alfie-study-sessions";

const elements = {
  status: document.querySelector("#cloud-sync-status"),
  message: document.querySelector("#cloud-sync-message"),
  uploadButton: document.querySelector("#upload-cloud-data"),
  downloadButton: document.querySelector("#download-cloud-data"),
};

let currentSession = loadSavedSession();
let autoSyncTimer = null;
let syncInProgress = false;
let pendingAutomaticSync = false;
let syncReady = false;
let initializingUserId = "";

function getStorageKey(baseKey) {
  const owner = currentSession?.usuario?.id ? `user:${currentSession.usuario.id}` : "guest";
  return `${baseKey}:${owner}`;
}

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function renderSyncState() {
  const authenticated = Boolean(currentSession?.token);
  elements.uploadButton.disabled = !authenticated;
  elements.downloadButton.disabled = !authenticated;
  elements.status.textContent = authenticated
    ? "Comprobando las copias local y remota..."
    : "Inicia sesión para sincronizar.";
}

function showMessage(message, type) {
  elements.message.textContent = message;
  elements.message.className = `alert alert-${type} mt-3 mb-0`;
}

function setLoading(loading) {
  elements.uploadButton.disabled = loading || !currentSession?.token;
  elements.downloadButton.disabled = loading || !currentSession?.token;
}

function getLocalStudyData() {
  const settings = readJson(
    getStorageKey(SETTINGS_BASE),
    {
      focus: 25,
      shortBreak: 5,
      longBreak: 15,
      soundEnabled: true,
      soundVolume: 60,
      compactMode: false,
      sessionCheckpoints: true,
    },
  );
  const projects = readJson(getStorageKey(PROJECTS_BASE), []);
  const sessions = readJson(getStorageKey(SESSIONS_BASE), []).map((session) => ({
    ...session,
    id: String(session.id),
    projectId: session.projectId ? String(session.projectId) : "",
    taskId: session.taskId ? String(session.taskId) : "",
  }));

  return { settings, projects, sessions };
}

function normalizeStudyData(studyData) {
  const settings = studyData.settings || {};

  return {
    settings: {
      focus: Number(settings.focus || 25),
      shortBreak: Number(settings.shortBreak || 5),
      longBreak: Number(settings.longBreak || 15),
    },
    projects: (studyData.projects || []).map((project) => ({
      id: String(project.id),
      name: project.name,
      tasks: (project.tasks || []).map((task) => ({ id: String(task.id), name: task.name }))
        .sort((a, b) => a.id.localeCompare(b.id)),
    })).sort((a, b) => a.id.localeCompare(b.id)),
    sessions: (studyData.sessions || []).map((session) => ({
      id: String(session.id),
      mode: session.mode || "focus",
      projectId: session.projectId ? String(session.projectId) : "",
      taskId: session.taskId ? String(session.taskId) : "",
      project: session.project,
      task: session.task || "",
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      durationSeconds: Number(session.durationSeconds),
      notes: session.notes || "",
      createdManually: Boolean(session.createdManually),
    })).sort((a, b) => a.id.localeCompare(b.id)),
  };
}

function studyDataMatches(localData, remoteData) {
  return JSON.stringify(normalizeStudyData(localData)) === JSON.stringify(normalizeStudyData(remoteData));
}

function hasStudyRecords(studyData) {
  return studyData.projects.length > 0 || studyData.sessions.length > 0;
}

async function initializeSyncState() {
  const userId = currentSession?.usuario?.id;
  if (!userId || initializingUserId === userId) return;

  initializingUserId = userId;
  syncReady = false;
  elements.status.textContent = "Comprobando las copias local y remota...";
  setLoading(true);

  try {
    const [localData, remoteData] = [getLocalStudyData(), await downloadStudyData(currentSession.token)];
    const localHasData = hasStudyRecords(localData);
    const remoteHasData = hasStudyRecords(remoteData);

    if (studyDataMatches(localData, remoteData) || (!localHasData && !remoteHasData)) {
      syncReady = true;
      elements.status.textContent = "Sincronización automática activa.";
    } else if (remoteHasData && !localHasData) {
      elements.status.textContent = `MongoDB contiene ${remoteData.sessions.length} sesiones. Pulsa Recuperar.`;
    } else if (localHasData && !remoteHasData) {
      elements.status.textContent = "MongoDB está vacío. Pulsa Guardar para iniciar la sincronización.";
    } else {
      elements.status.textContent = "Las copias son diferentes. Elige Guardar o Recuperar.";
    }
  } catch {
    elements.status.textContent = "No se pudo comprobar MongoDB. Los datos locales siguen disponibles.";
  } finally {
    setLoading(false);
  }
}

async function performUpload(showResultMessage = false, force = false) {
  if (!currentSession?.token) return;
  if (!syncReady && !force) return;

  if (syncInProgress) {
    pendingAutomaticSync = true;
    return;
  }

  const studyData = getLocalStudyData();

  try {
    syncInProgress = true;
    setLoading(true);
    elements.status.textContent = "Sincronizando cambios...";
    const result = await uploadStudyData(currentSession.token, studyData);
    syncReady = true;
    const syncTime = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    elements.status.textContent = `Sincronizado a las ${syncTime}.`;

    if (showResultMessage) {
      showMessage(
        `Sincronizado: ${result.sessionCount} sesiones y ${result.projectCount} proyectos.`,
        "success",
      );
    }
  } catch (error) {
    elements.status.textContent = "Cambios guardados localmente. Sincronización pendiente.";
    if (showResultMessage) showMessage(error.message, "danger");
  } finally {
    syncInProgress = false;
    setLoading(false);

    if (pendingAutomaticSync) {
      pendingAutomaticSync = false;
      scheduleAutomaticSync(250);
    }
  }
}

async function uploadToCloud() {
  const studyData = getLocalStudyData();
  const confirmed = window.confirm(
    `Guardar ${studyData.sessions.length} sesiones y ${studyData.projects.length} proyectos en MongoDB?`,
  );
  if (confirmed) await performUpload(true, true);
}

function scheduleAutomaticSync(delay = 1200) {
  if (!currentSession?.token) return;

  if (!syncReady) {
    elements.status.textContent = "Cambio local pendiente. Elige Guardar o Recuperar antes de sincronizar.";
    return;
  }

  window.clearTimeout(autoSyncTimer);
  elements.status.textContent = "Cambios pendientes de sincronizar...";
  autoSyncTimer = window.setTimeout(() => performUpload(), delay);
}

async function downloadFromCloud() {
  try {
    setLoading(true);
    const studyData = await downloadStudyData(currentSession.token);

    if (!studyData.sessions.length && !studyData.projects.length) {
      showMessage("La cuenta todavía no tiene datos guardados en MongoDB.", "warning");
      return;
    }

    const confirmed = window.confirm(
      `Recuperar ${studyData.sessions.length} sesiones? Los datos locales serán reemplazados.`,
    );
    if (!confirmed) return;

    const localSettings = readJson(getStorageKey(SETTINGS_BASE), {});
    const mergedSettings = {
      ...studyData.settings,
      soundEnabled: localSettings.soundEnabled !== false,
      soundVolume: Number(localSettings.soundVolume ?? 60),
      compactMode: localSettings.compactMode === true,
      sessionCheckpoints: localSettings.sessionCheckpoints !== false,
    };

    localStorage.setItem(getStorageKey(SETTINGS_BASE), JSON.stringify(mergedSettings));
    localStorage.setItem(getStorageKey(PROJECTS_BASE), JSON.stringify(studyData.projects));
    localStorage.setItem(getStorageKey(SESSIONS_BASE), JSON.stringify(studyData.sessions));
    window.location.reload();
  } catch (error) {
    showMessage(error.message, "danger");
  } finally {
    setLoading(false);
  }
}

elements.uploadButton.addEventListener("click", uploadToCloud);
elements.downloadButton.addEventListener("click", downloadFromCloud);
window.addEventListener("alfie:auth-changed", (event) => {
  const previousUserId = currentSession?.usuario?.id;
  currentSession = event.detail;
  const nextUserId = currentSession?.usuario?.id;

  // La validacion del token puede anunciar dos veces al mismo usuario.
  // En ese caso conservamos el estado que ya calculo la sincronizacion inicial.
  if (previousUserId === nextUserId && initializingUserId === nextUserId) return;

  if (!currentSession) {
    window.clearTimeout(autoSyncTimer);
    syncReady = false;
    initializingUserId = "";
  } else if (previousUserId !== nextUserId) {
    initializingUserId = "";
  }

  elements.message.classList.add("d-none");
  renderSyncState();
  if (document.documentElement.dataset.studyStorageReady === "true") {
    initializeSyncState();
  }
});
window.addEventListener("alfie:data-changed", () => scheduleAutomaticSync());
window.addEventListener("alfie:backup-imported", () => {
  if (!currentSession?.token) return;

  window.clearTimeout(autoSyncTimer);
  syncReady = false;
  elements.status.textContent = "Copia importada. Elige Guardar o Recuperar antes de sincronizar.";
});
window.addEventListener("alfie:study-ready", initializeSyncState);

renderSyncState();
if (document.documentElement.dataset.studyStorageReady === "true") {
  initializeSyncState();
}
