document.addEventListener("DOMContentLoaded", () => {
  const ALFIE_SPRITE = "assets/world/sprites/alfie-resting-v1-clean.png";
  const catalog = window.AlfieWorldCatalog;

  const elements = {
    canvas: document.querySelector("#alfie-world-canvas"),
    empty: document.querySelector("#world-empty"),
    projectSelect: document.querySelector("#world-project-select"),
    era: document.querySelector("#alfie-world-era"),
    previousEra: document.querySelector("#world-previous-era"),
    nextEra: document.querySelector("#world-next-era"),
    eraPosition: document.querySelector("#world-era-position"),
    totalTime: document.querySelector("#world-total-time"),
    unlockCount: document.querySelector("#world-unlock-count"),
    footprintCount: document.querySelector("#world-footprint-count"),
    nextTime: document.querySelector("#world-next-time"),
    nextReward: document.querySelector("#world-next-reward"),
    progress: document.querySelector("#world-progress"),
    progressBar: document.querySelector("#world-progress-bar"),
    unlockToast: document.querySelector("#world-unlock-toast"),
    unlockToastName: document.querySelector("#world-unlock-toast-name"),
  };

  if (!catalog || !window.AlfieWorldScenes || !elements.canvas) return;

  const context = elements.canvas.getContext("2d");
  const alfieImage = new Image();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = window.AlfieWorldScenes.createRenderer(context, alfieImage, { reduceMotion });
  let worldData = { projects: [], sessions: [], selectedProjectId: "" };
  let selectedProjectId = "";
  let lastPlanProjectId = null;
  let viewedEraId = 0;
  let currentProgress = null;
  let previousMinutes = null;
  let celebrationEndsAt = 0;
  let toastEndsAt = 0;
  let lastFrameAt = 0;

  function formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours} h ${String(minutes).padStart(2, "0")} min`;
  }

  function formatMilestoneTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (!hours) return `${minutes} min`;
    return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
  }

  function getProjectSeconds(project) {
    return worldData.sessions.reduce((total, session) => {
      const belongsById = String(session.projectId || "") === String(project.id);
      const belongsByLegacyName = !session.projectId && session.project === project.name;
      return belongsById || belongsByLegacyName
        ? total + Number(session.durationSeconds || 0)
        : total;
    }, 0);
  }

  function calculateProgress(project) {
    const totalSeconds = getProjectSeconds(project);
    const totalMinutes = totalSeconds / 60;
    const unlocked = catalog.MILESTONES.filter((milestone) => totalMinutes >= milestone.minutes);
    const currentEra = catalog.getEra(totalMinutes);
    const eraMilestones = catalog.getEraMilestones(currentEra.id);
    const eraUnlocked = eraMilestones.filter((milestone) => totalMinutes >= milestone.minutes);
    const next = catalog.getNextMilestone(totalMinutes);
    const latestCatalogThreshold = unlocked.at(-1)?.minutes || 0;
    const previousThreshold = next.repeatable
      ? Math.floor(totalMinutes / 25) * 25
      : latestCatalogThreshold;
    const interval = Math.max(1, next.minutes - previousThreshold);
    const percentage = Math.min(100, ((totalMinutes - previousThreshold) / interval) * 100);

    return {
      totalSeconds,
      totalMinutes,
      unlocked,
      currentEra,
      eraMilestones,
      eraUnlocked,
      next,
      percentage,
      completedPomodoros: Math.floor(totalMinutes / 25),
    };
  }

  function fillProjectSelect(followPlanSelection) {
    const previousSelection = selectedProjectId;
    elements.projectSelect.innerHTML = '<option value="">Selecciona un proyecto</option>';

    worldData.projects.forEach((project) => {
      const option = document.createElement("option");
      option.value = String(project.id);
      option.textContent = project.name;
      elements.projectSelect.appendChild(option);
    });

    // El selector del mundo puede seguir al plan de sesión sin perder una
    // elección manual cuando solo se refrescan las estadísticas.
    const preferredId = followPlanSelection
      ? worldData.selectedProjectId
      : previousSelection || worldData.selectedProjectId;
    const preferredExists = worldData.projects.some((project) => String(project.id) === String(preferredId));
    selectedProjectId = preferredExists ? String(preferredId) : String(worldData.projects[0]?.id || "");
    elements.projectSelect.value = selectedProjectId;

    if (selectedProjectId !== previousSelection) {
      previousMinutes = null;
      viewedEraId = 0;
    }
  }

  function findCrossedReward(progress) {
    if (previousMinutes === null || progress.totalMinutes <= previousMinutes) return null;

    const crossedCatalogRewards = catalog.MILESTONES.filter(
      (milestone) => milestone.minutes > previousMinutes && milestone.minutes <= progress.totalMinutes,
    );
    if (crossedCatalogRewards.length) return crossedCatalogRewards.at(-1);

    const previousPomodoros = Math.floor(previousMinutes / 25);
    if (progress.completedPomodoros > previousPomodoros) {
      return { name: "Nueva estrella en el universo", repeatable: true };
    }
    return null;
  }

  function showReward(reward) {
    if (!reward) return;
    celebrationEndsAt = performance.now() + 1800;
    toastEndsAt = performance.now() + 4200;
    elements.unlockToastName.textContent = reward.name;
    elements.unlockToast.classList.add("is-visible");
  }

  function updateEraBrowser() {
    if (!currentProgress) {
      elements.previousEra.disabled = true;
      elements.nextEra.disabled = true;
      elements.eraPosition.textContent = "Era 0 de 8";
      return;
    }

    const viewedEra = catalog.ERAS[viewedEraId];
    elements.era.textContent = `Era ${viewedEra.id} · ${viewedEra.name}`;
    elements.eraPosition.textContent = `Era ${viewedEra.id} de 8`;
    elements.previousEra.disabled = viewedEraId === 0;
    elements.nextEra.disabled = viewedEraId >= currentProgress.currentEra.id;
  }

  function updateSummary() {
    const project = worldData.projects.find((item) => String(item.id) === selectedProjectId);
    elements.empty.classList.toggle("d-none", Boolean(project));

    if (!project) {
      currentProgress = null;
      elements.totalTime.textContent = "0 h 00 min";
      elements.unlockCount.textContent = "0 de 12";
      elements.footprintCount.textContent = "0";
      elements.nextTime.textContent = "25 min";
      elements.nextReward.textContent = "???";
      elements.progress.setAttribute("aria-valuenow", "0");
      elements.progressBar.style.width = "0%";
      updateEraBrowser();
      return;
    }

    const progress = calculateProgress(project);
    const crossedReward = findCrossedReward(progress);
    const eraChanged = currentProgress && progress.currentEra.id > currentProgress.currentEra.id;
    if (previousMinutes === null || eraChanged) viewedEraId = progress.currentEra.id;
    showReward(crossedReward);
    previousMinutes = progress.totalMinutes;
    currentProgress = progress;

    elements.totalTime.textContent = formatDuration(progress.totalSeconds);
    elements.unlockCount.textContent = `${progress.eraUnlocked.length} de ${progress.eraMilestones.length}`;
    elements.footprintCount.textContent = String(progress.completedPomodoros);
    elements.nextTime.textContent = formatMilestoneTime(progress.next.minutes);
    elements.nextReward.textContent = "???";
    elements.progress.setAttribute("aria-valuenow", String(Math.round(progress.percentage)));
    elements.progressBar.style.width = `${progress.percentage}%`;
    elements.canvas.setAttribute(
      "aria-label",
      `${project.name}: ${formatDuration(progress.totalSeconds)}, Era ${progress.currentEra.id}, ${progress.currentEra.name}`,
    );
    updateEraBrowser();
  }

  function drawFrame(now) {
    if (!currentProgress) {
      context.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
      return;
    }

    if (toastEndsAt && now >= toastEndsAt) {
      elements.unlockToast.classList.remove("is-visible");
      toastEndsAt = 0;
    }

    const viewedEra = catalog.ERAS[viewedEraId];
    renderer.draw({
      now,
      totalMinutes: currentProgress.totalMinutes,
      viewedEra,
      isNight: new Date().getHours() < 7 || new Date().getHours() >= 20,
      celebrating: now < celebrationEndsAt,
      has: (milestoneId) => currentProgress.unlocked.some((milestone) => milestone.id === milestoneId),
    });
  }

  function animate(now) {
    if (now - lastFrameAt > 32) {
      drawFrame(now);
      lastFrameAt = now;
    }
    window.requestAnimationFrame(animate);
  }

  function receiveWorldData(event) {
    worldData = event.detail || worldData;
    const planProjectId = String(worldData.selectedProjectId || "");
    const followPlanSelection = lastPlanProjectId === null || planProjectId !== lastPlanProjectId;
    lastPlanProjectId = planProjectId;
    fillProjectSelect(followPlanSelection);
    updateSummary();
  }

  elements.projectSelect.addEventListener("change", () => {
    selectedProjectId = elements.projectSelect.value;
    previousMinutes = null;
    viewedEraId = 0;
    updateSummary();
  });

  elements.previousEra.addEventListener("click", () => {
    viewedEraId = Math.max(0, viewedEraId - 1);
    updateEraBrowser();
    drawFrame(performance.now());
  });

  elements.nextEra.addEventListener("click", () => {
    const lastUnlockedEra = currentProgress?.currentEra.id || 0;
    viewedEraId = Math.min(lastUnlockedEra, viewedEraId + 1);
    updateEraBrowser();
    drawFrame(performance.now());
  });

  window.addEventListener("alfie:world-data", receiveWorldData);
  window.addEventListener("alfie:study-ready", receiveWorldData);

  alfieImage.src = ALFIE_SPRITE;
  alfieImage.addEventListener("load", () => drawFrame(performance.now()));
  window.requestAnimationFrame(animate);
});
