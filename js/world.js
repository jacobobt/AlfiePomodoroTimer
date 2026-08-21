document.addEventListener("DOMContentLoaded", () => {
  const WORLD_WIDTH = 1600;
  const WORLD_HEIGHT = 900;
  const ALFIE_SPRITE = "assets/world/sprites/alfie-resting-v1-clean.png";

  // Los hitos son datos, no condiciones repartidas por todo el programa.
  // Así podremos ampliar la progresión añadiendo objetos a este array.
  const MILESTONES = [
    { id: "first-ball", minutes: 25, name: "Primera pelota" },
    { id: "first-snack", minutes: 50, name: "Primer snack" },
    { id: "second-ball", minutes: 75, name: "Segunda pelota" },
    { id: "toy-bone", minutes: 100, name: "Hueso de juguete" },
    { id: "better-bowl", minutes: 125, name: "Cuenco con comida" },
    { id: "chicken", minutes: 150, name: "Primer pollo" },
    { id: "rubber-duck", minutes: 175, name: "Pato de goma" },
    { id: "better-blanket", minutes: 200, name: "Manta más cómoda" },
    { id: "small-bed", minutes: 225, name: "Cama pequeña" },
    { id: "toy-basket", minutes: 250, name: "Cesta de juguetes" },
    { id: "warm-lamp", minutes: 275, name: "Lámpara cálida" },
    { id: "patio-door", minutes: 300, name: "Salida al patio" },
  ];

  const elements = {
    canvas: document.querySelector("#alfie-world-canvas"),
    empty: document.querySelector("#world-empty"),
    projectSelect: document.querySelector("#world-project-select"),
    era: document.querySelector("#alfie-world-era"),
    totalTime: document.querySelector("#world-total-time"),
    unlockCount: document.querySelector("#world-unlock-count"),
    nextTime: document.querySelector("#world-next-time"),
    nextReward: document.querySelector("#world-next-reward"),
    progress: document.querySelector("#world-progress"),
    progressBar: document.querySelector("#world-progress-bar"),
  };

  const context = elements.canvas.getContext("2d");
  const alfieImage = new Image();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let worldData = { projects: [], sessions: [], selectedProjectId: "" };
  let selectedProjectId = "";
  let lastPlanProjectId = null;
  let currentProgress = null;
  let previousMinutes = null;
  let celebrationEndsAt = 0;
  let lastFrameAt = 0;

  function formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours} h ${String(minutes).padStart(2, "0")} min`;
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
    const unlocked = MILESTONES.filter((milestone) => totalMinutes >= milestone.minutes);
    const next = MILESTONES.find((milestone) => totalMinutes < milestone.minutes) || null;
    const previousThreshold = unlocked.at(-1)?.minutes || 0;
    const nextThreshold = next?.minutes || previousThreshold;
    const interval = Math.max(1, nextThreshold - previousThreshold);
    const percentage = next
      ? Math.min(100, ((totalMinutes - previousThreshold) / interval) * 100)
      : 100;

    return { totalSeconds, totalMinutes, unlocked, next, percentage };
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

    // Si el usuario cambia el proyecto del plan, el mundo lo sigue. En los
    // demás refrescos conservamos la elección hecha dentro del propio mundo.
    const preferredId = followPlanSelection
      ? worldData.selectedProjectId
      : previousSelection || worldData.selectedProjectId;
    const preferredExists = worldData.projects.some((project) => String(project.id) === String(preferredId));
    selectedProjectId = preferredExists ? String(preferredId) : String(worldData.projects[0]?.id || "");
    elements.projectSelect.value = selectedProjectId;

    if (selectedProjectId !== previousSelection) previousMinutes = null;
  }

  function updateSummary() {
    const project = worldData.projects.find((item) => String(item.id) === selectedProjectId);
    elements.empty.classList.toggle("d-none", Boolean(project));

    if (!project) {
      currentProgress = null;
      elements.totalTime.textContent = "0 h 00 min";
      elements.unlockCount.textContent = `0 de ${MILESTONES.length}`;
      elements.nextTime.textContent = "25 min";
      elements.nextReward.textContent = "???";
      elements.progress.setAttribute("aria-valuenow", "0");
      elements.progressBar.style.width = "0%";
      return;
    }

    const progress = calculateProgress(project);
    const crossedMilestone = previousMinutes !== null
      && progress.totalMinutes > previousMinutes
      && MILESTONES.some((item) => item.minutes > previousMinutes && item.minutes <= progress.totalMinutes);

    if (crossedMilestone) celebrationEndsAt = performance.now() + 1800;
    previousMinutes = progress.totalMinutes;
    currentProgress = progress;

    elements.totalTime.textContent = formatDuration(progress.totalSeconds);
    elements.unlockCount.textContent = `${progress.unlocked.length} de ${MILESTONES.length}`;
    elements.nextTime.textContent = progress.next ? `${progress.next.minutes} min` : "Era completada";
    elements.nextReward.textContent = progress.next ? "???" : "El patio espera a Alfie";
    elements.progress.setAttribute("aria-valuenow", String(Math.round(progress.percentage)));
    elements.progressBar.style.width = `${progress.percentage}%`;
    elements.canvas.setAttribute(
      "aria-label",
      `${project.name}: ${formatDuration(progress.totalSeconds)}, ${progress.unlocked.length} recuerdos desbloqueados`,
    );
  }

  function hasMilestone(id) {
    return currentProgress?.unlocked.some((milestone) => milestone.id === id);
  }

  function roundedRect(x, y, width, height, radius, color) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fillStyle = color;
    context.fill();
  }

  function drawBall(x, y, radius, color, stripe) {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
    context.lineWidth = 8;
    context.strokeStyle = "rgb(24 32 27 / 18%)";
    context.stroke();
    context.beginPath();
    context.arc(x, y, radius * 0.58, -0.9, 0.9);
    context.strokeStyle = stripe;
    context.lineWidth = 10;
    context.stroke();
  }

  function drawBone(x, y) {
    context.save();
    context.translate(x, y);
    context.rotate(-0.2);
    context.fillStyle = "#f0dfbd";
    roundedRect(-54, -17, 108, 34, 16, "#f0dfbd");
    [[-54, -16], [-54, 16], [54, -16], [54, 16]].forEach(([cx, cy]) => {
      context.beginPath();
      context.arc(cx, cy, 22, 0, Math.PI * 2);
      context.fill();
    });
    context.restore();
  }

  function drawDuck(x, y) {
    context.fillStyle = "#e7b83c";
    context.beginPath();
    context.ellipse(x, y, 54, 40, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x + 30, y - 37, 31, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#e56f51";
    context.beginPath();
    context.ellipse(x + 61, y - 35, 21, 10, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#18201b";
    context.beginPath();
    context.arc(x + 38, y - 44, 4, 0, Math.PI * 2);
    context.fill();
  }

  function drawRoom() {
    context.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    context.fillStyle = "#e7e1d5";
    context.fillRect(0, 0, WORLD_WIDTH, 610);
    context.fillStyle = "#b9825e";
    context.fillRect(0, 610, WORLD_WIDTH, 290);
    context.fillStyle = "rgb(255 248 222 / 36%)";
    context.beginPath();
    context.moveTo(930, 0);
    context.lineTo(1410, 0);
    context.lineTo(1120, 610);
    context.lineTo(710, 610);
    context.closePath();
    context.fill();

    context.strokeStyle = "rgb(80 55 38 / 18%)";
    context.lineWidth = 3;
    for (let y = 690; y < WORLD_HEIGHT; y += 78) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(WORLD_WIDTH, y);
      context.stroke();
    }

    context.fillStyle = "#76523d";
    context.fillRect(0, 592, WORLD_WIDTH, 24);

    if (hasMilestone("patio-door")) {
      roundedRect(1300, 160, 235, 455, 6, "#365b49");
      roundedRect(1322, 184, 191, 431, 3, "#a9cdb6");
      context.fillStyle = "#d9b44a";
      context.beginPath();
      context.arc(1484, 405, 10, 0, Math.PI * 2);
      context.fill();
    }

    // La manta y el cuenco forman parte del humilde estado inicial.
    const blanketColor = hasMilestone("better-blanket") ? "#55765e" : "#70836a";
    roundedRect(210, 670, 710, 145, 46, "rgb(24 32 27 / 15%)");
    roundedRect(200, 650, 710, 145, 46, blanketColor);
    if (hasMilestone("better-blanket")) {
      context.strokeStyle = "#d2ddca";
      context.lineWidth = 5;
      context.setLineDash([14, 12]);
      context.strokeRect(230, 680, 650, 86);
      context.setLineDash([]);
    }

    context.fillStyle = "#bf563f";
    context.beginPath();
    context.ellipse(1135, 738, 92, 37, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = hasMilestone("better-bowl") ? "#d9a84e" : "#d97a5d";
    context.beginPath();
    context.ellipse(1135, 720, 82, 32, 0, 0, Math.PI * 2);
    context.fill();
    if (hasMilestone("better-bowl")) {
      context.fillStyle = "#7f5135";
      context.beginPath();
      context.ellipse(1135, 716, 58, 18, 0, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawUnlockedObjects() {
    if (hasMilestone("small-bed")) {
      context.strokeStyle = "#365b49";
      context.lineWidth = 18;
      context.beginPath();
      context.roundRect(165, 625, 780, 205, 54);
      context.stroke();
    }
    if (hasMilestone("first-ball")) drawBall(1040, 790, 38, "#e56f51", "#f5c4b8");
    if (hasMilestone("second-ball")) drawBall(1270, 815, 31, "#39705a", "#c6ddd1");
    if (hasMilestone("first-snack")) roundedRect(980, 650, 56, 26, 10, "#9b653d");
    if (hasMilestone("toy-bone")) drawBone(1380, 785);
    if (hasMilestone("chicken")) {
      context.fillStyle = "#c9743f";
      context.beginPath();
      context.ellipse(1045, 650, 46, 31, -0.25, 0, Math.PI * 2);
      context.fill();
      drawBone(1094, 626);
    }
    if (hasMilestone("rubber-duck")) drawDuck(1265, 655);
    if (hasMilestone("toy-basket")) {
      roundedRect(1370, 620, 150, 108, 18, "#986b43");
      context.strokeStyle = "#c79d70";
      context.lineWidth = 8;
      for (let x = 1395; x < 1510; x += 32) {
        context.beginPath();
        context.moveTo(x, 630);
        context.lineTo(x, 714);
        context.stroke();
      }
    }
    if (hasMilestone("warm-lamp")) {
      context.fillStyle = "#365b49";
      context.fillRect(90, 315, 18, 315);
      context.beginPath();
      context.moveTo(28, 325);
      context.lineTo(170, 325);
      context.lineTo(140, 220);
      context.lineTo(58, 220);
      context.closePath();
      context.fillStyle = "#d9b44a";
      context.fill();
    }
  }

  function drawAlfie(now) {
    const breathing = reduceMotion ? 0 : Math.sin(now / 850) * 0.008;
    const celebrating = now < celebrationEndsAt;
    const bounce = celebrating && !reduceMotion ? Math.abs(Math.sin(now / 90)) * 22 : 0;
    const width = 760;
    const height = 760;
    const x = 160;
    const y = 245 - bounce;

    context.save();
    context.translate(x + width / 2, y + height / 2);
    context.scale(1 + breathing, 1 - breathing);
    context.drawImage(alfieImage, -width / 2, -height / 2, width, height);
    context.restore();

    if (celebrating) {
      const colors = ["#e56f51", "#286443", "#d9b44a"];
      for (let index = 0; index < 18; index += 1) {
        const angle = index * 1.7;
        const distance = 95 + ((now / 6 + index * 37) % 180);
        const cx = 520 + Math.cos(angle) * distance;
        const cy = 430 + Math.sin(angle) * distance * 0.65;
        context.fillStyle = colors[index % colors.length];
        context.fillRect(cx, cy, 10, 18);
      }
    }
  }

  function drawFrame(now) {
    drawRoom();
    if (currentProgress) {
      drawUnlockedObjects();
      if (alfieImage.complete && alfieImage.naturalWidth) drawAlfie(now);
    }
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
    updateSummary();
  });
  window.addEventListener("alfie:world-data", receiveWorldData);
  window.addEventListener("alfie:study-ready", receiveWorldData);

  alfieImage.src = ALFIE_SPRITE;
  alfieImage.addEventListener("load", () => drawFrame(performance.now()));
  window.requestAnimationFrame(animate);
});
