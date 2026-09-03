document.addEventListener("DOMContentLoaded", () => {
  const ALFIE_SPRITE = "assets/world/sprites/alfie-resting-v1-clean.png";
  const catalog = window.AlfieWorldCatalog;

  const elements = {
    canvas: document.querySelector("#alfie-world-canvas"),
    empty: document.querySelector("#world-empty"),
    ageBanner: document.querySelector("#world-age-banner"),
    ageName: document.querySelector("#world-age-name"),
    ageLocation: document.querySelector("#world-age-location"),
    projectSelect: document.querySelector("#world-project-select"),
    era: document.querySelector("#alfie-world-era"),
    previousEra: document.querySelector("#world-previous-era"),
    nextEra: document.querySelector("#world-next-era"),
    eraPosition: document.querySelector("#world-era-position"),
    eraTrack: document.querySelector("#world-era-track"),
    totalTime: document.querySelector("#world-total-time"),
    unlockCount: document.querySelector("#world-unlock-count"),
    footprintCount: document.querySelector("#world-footprint-count"),
    nextTime: document.querySelector("#world-next-time"),
    nextReward: document.querySelector("#world-next-reward"),
    progress: document.querySelector("#world-progress"),
    progressBar: document.querySelector("#world-progress-bar"),
    unlockToast: document.querySelector("#world-unlock-toast"),
    unlockToastName: document.querySelector("#world-unlock-toast-name"),
    gallery: document.querySelector("#world-project-gallery"),
    galleryEmpty: document.querySelector("#world-gallery-empty"),
    galleryCount: document.querySelector("#world-gallery-count"),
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
  const ERA_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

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

  function getEraLabel(era) {
    return `Era ${ERA_NUMERALS[era.id] || era.id + 1}`;
  }

  function renderEraTrack() {
    const lastUnlockedEra = currentProgress?.currentEra.id ?? -1;
    elements.eraTrack.innerHTML = "";

    catalog.ERAS.forEach((era) => {
      const button = document.createElement("button");
      const number = document.createElement("span");
      const name = document.createElement("span");
      const isUnlocked = era.id <= lastUnlockedEra;
      const isCurrent = era.id === viewedEraId && isUnlocked;

      button.type = "button";
      button.className = `world-era-step${isUnlocked ? " is-unlocked" : ""}${isCurrent ? " is-current" : ""}`;
      button.disabled = !isUnlocked;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(isCurrent));
      button.setAttribute("aria-label", `${getEraLabel(era)}: ${era.name}${isUnlocked ? "" : ", bloqueada"}`);
      number.className = "world-era-step__number";
      number.textContent = ERA_NUMERALS[era.id] || String(era.id + 1);
      name.className = "world-era-step__name";
      name.textContent = era.shortName;
      button.append(number, name);

      button.addEventListener("click", () => {
        viewedEraId = era.id;
        updateEraBrowser();
        drawFrame(performance.now());
      });

      elements.eraTrack.appendChild(button);
    });
  }

  function updateEraBrowser() {
    if (!currentProgress) {
      elements.previousEra.disabled = true;
      elements.nextEra.disabled = true;
      elements.ageBanner.classList.add("d-none");
      elements.eraPosition.textContent = "Ninguna era desbloqueada";
      renderEraTrack();
      return;
    }

    const viewedEra = catalog.ERAS[viewedEraId];
    const viewedEraMilestones = catalog.getEraMilestones(viewedEra.id);
    const viewedEraUnlocked = viewedEraMilestones.filter(
      (milestone) => currentProgress.totalMinutes >= milestone.minutes,
    );
    elements.ageBanner.classList.remove("d-none");
    elements.ageName.textContent = viewedEra.name;
    elements.ageLocation.textContent = viewedEra.location;
    elements.era.textContent = `${getEraLabel(viewedEra)} · ${viewedEra.name} · ${viewedEra.tagline}`;
    elements.unlockCount.textContent = `${viewedEraUnlocked.length} de ${viewedEraMilestones.length}`;
    elements.eraPosition.textContent = `${getEraLabel(viewedEra)} de ${ERA_NUMERALS.at(-1)}`;
    elements.previousEra.disabled = viewedEraId === 0;
    elements.nextEra.disabled = viewedEraId >= currentProgress.currentEra.id;
    renderEraTrack();
  }

  function drawProjectThumbnail(canvas, progress) {
    const thumbnailContext = canvas.getContext("2d");
    // El motor trabaja con 1600 x 900. Escalamos el contexto para obtener una
    // miniatura más ligera sin mantener otro juego de coordenadas.
    thumbnailContext.scale(0.5, 0.5);
    const thumbnailRenderer = window.AlfieWorldScenes.createRenderer(thumbnailContext, alfieImage, {
      reduceMotion: true,
    });
    thumbnailRenderer.draw({
      now: 0,
      totalMinutes: progress.totalMinutes,
      viewedEra: progress.currentEra,
      isNight: new Date().getHours() < 7 || new Date().getHours() >= 20,
      celebrating: false,
      has: (milestoneId) => progress.unlocked.some((milestone) => milestone.id === milestoneId),
    });
  }

  function renderProjectGallery() {
    const projectsWithProgress = worldData.projects
      .map((project) => ({ project, progress: calculateProgress(project) }))
      .sort((first, second) => {
        const timeDifference = second.progress.totalSeconds - first.progress.totalSeconds;
        return timeDifference || first.project.name.localeCompare(second.project.name, "es");
      });
    const maximumSeconds = projectsWithProgress[0]?.progress.totalSeconds || 0;

    elements.gallery.innerHTML = "";
    elements.galleryEmpty.classList.toggle("d-none", projectsWithProgress.length > 0);
    elements.galleryCount.textContent = `${projectsWithProgress.length} ${projectsWithProgress.length === 1 ? "proyecto" : "proyectos"}`;

    projectsWithProgress.forEach(({ project, progress }) => {
      const relativePercentage = maximumSeconds
        ? (progress.totalSeconds / maximumSeconds) * 100
        : 0;
      const card = document.createElement("button");
      const canvas = document.createElement("canvas");
      const body = document.createElement("span");
      const heading = document.createElement("span");
      const projectName = document.createElement("strong");
      const projectTime = document.createElement("span");
      const meta = document.createElement("span");
      const eraName = document.createElement("span");
      const comparison = document.createElement("span");
      const track = document.createElement("span");
      const bar = document.createElement("span");
      const isSelected = String(project.id) === selectedProjectId;

      card.type = "button";
      card.className = `world-project-card${isSelected ? " is-selected" : ""}`;
      card.dataset.projectId = String(project.id);
      card.setAttribute("aria-pressed", String(isSelected));
      card.setAttribute(
        "aria-label",
        `${project.name}: ${formatDuration(progress.totalSeconds)}, ${getEraLabel(progress.currentEra)}, ${progress.currentEra.name}`,
      );

      canvas.width = 800;
      canvas.height = 450;
      canvas.setAttribute("aria-hidden", "true");
      body.className = "world-project-card__body";
      heading.className = "world-project-card__heading";
      projectName.textContent = project.name;
      projectTime.className = "world-project-card__time";
      projectTime.textContent = formatDuration(progress.totalSeconds);
      meta.className = "world-project-card__meta";
      eraName.textContent = `${getEraLabel(progress.currentEra)} · ${progress.currentEra.name}`;
      comparison.textContent = `${Math.round(relativePercentage)}%`;
      track.className = "world-project-card__track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `${project.name}: proporción respecto al proyecto con más horas`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(Math.round(relativePercentage)));
      bar.className = "world-project-card__bar";
      bar.style.width = `${relativePercentage}%`;

      heading.append(projectName, projectTime);
      meta.append(eraName, comparison);
      track.appendChild(bar);
      body.append(heading, meta, track);
      card.append(canvas, body);
      elements.gallery.appendChild(card);
      drawProjectThumbnail(canvas, progress);

      card.addEventListener("click", () => {
        selectedProjectId = String(project.id);
        elements.projectSelect.value = selectedProjectId;
        previousMinutes = null;
        viewedEraId = progress.currentEra.id;
        updateSummary();
      });
    });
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
      renderProjectGallery();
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
      `${project.name}: ${formatDuration(progress.totalSeconds)}, ${getEraLabel(progress.currentEra)}, ${progress.currentEra.name}`,
    );
    updateEraBrowser();
    renderProjectGallery();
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
  alfieImage.addEventListener("load", () => {
    drawFrame(performance.now());
    renderProjectGallery();
  });
  window.requestAnimationFrame(animate);
});
