document.addEventListener("DOMContentLoaded", () => {
  const catalog = window.AlfieWorldCatalog;
  const container = document.querySelector("#preview-list");
  const alfieImage = new Image();
  const eraNumerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

  function formatHours(minutes) {
    return `${Math.floor(minutes / 60)} h`;
  }

  alfieImage.addEventListener("load", () => {
    catalog.ERAS.forEach((era) => {
      const totalMinutes = Number.isFinite(era.end) ? era.end : 96000;
      const section = document.createElement("section");
      const heading = document.createElement("h2");
      const meta = document.createElement("p");
      const stage = document.createElement("div");
      const canvas = document.createElement("canvas");

      section.setAttribute("aria-labelledby", `preview-era-${era.id}`);
      heading.className = "h4 fw-bold mb-1";
      heading.id = `preview-era-${era.id}`;
      heading.textContent = `Era ${eraNumerals[era.id]} · ${era.name}`;
      meta.className = "text-secondary mb-3";
      const hours = era.id === 8 ? "1.000 h en adelante" : `${formatHours(era.start)} – ${formatHours(era.end)}`;
      meta.textContent = `${era.location} · ${era.tagline} · ${hours}`;
      stage.className = "preview-stage";
      canvas.width = 1600;
      canvas.height = 900;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `${era.name}: escenario completamente construido`);

      stage.appendChild(canvas);
      section.append(heading, meta, stage);
      container.appendChild(section);

      const context = canvas.getContext("2d");
      const renderer = window.AlfieWorldScenes.createRenderer(context, alfieImage, { reduceMotion: true });
      renderer.draw({
        now: 0,
        totalMinutes,
        viewedEra: era,
        isNight: false,
        celebrating: false,
        has: (milestoneId) => {
          const milestone = catalog.MILESTONES.find((item) => item.id === milestoneId);
          return Boolean(milestone && milestone.minutes <= totalMinutes);
        },
      });
    });
  });

  alfieImage.src = "../assets/world/sprites/alfie-resting-v1-clean.png";
});
