(function createWorldScenes() {
  const WIDTH = 1600;
  const HEIGHT = 900;

  function createRenderer(context, alfieImage, options = {}) {
    const reduceMotion = Boolean(options.reduceMotion);

    function roundedRect(x, y, width, height, radius, color, stroke = "") {
      context.beginPath();
      context.roundRect(x, y, width, height, radius);
      context.fillStyle = color;
      context.fill();
      if (stroke) {
        context.strokeStyle = stroke;
        context.lineWidth = 5;
        context.stroke();
      }
    }

    function circle(x, y, radius, color, stroke = "") {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
      if (stroke) {
        context.strokeStyle = stroke;
        context.lineWidth = 4;
        context.stroke();
      }
    }

    function ellipse(x, y, radiusX, radiusY, color, rotation = 0) {
      context.beginPath();
      context.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    }

    function line(points, color, width = 6) {
      context.beginPath();
      points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
      context.strokeStyle = color;
      context.lineWidth = width;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.stroke();
    }

    function seeded(index, salt = 0) {
      const value = Math.sin(index * 91.17 + salt * 37.31) * 43758.5453;
      return value - Math.floor(value);
    }

    function drawSky(isNight, horizon = 610) {
      const gradient = context.createLinearGradient(0, 0, 0, horizon);
      gradient.addColorStop(0, isNight ? "#17263a" : "#9bc8d5");
      gradient.addColorStop(1, isNight ? "#405265" : "#f0ddae");
      context.fillStyle = gradient;
      context.fillRect(0, 0, WIDTH, horizon);

      if (isNight) {
        for (let index = 0; index < 34; index += 1) {
          circle(40 + seeded(index, 1) * 1510, 30 + seeded(index, 2) * (horizon - 90), 2 + seeded(index, 3) * 2, "#f7e9b2");
        }
        circle(1320, 118, 50, "#f1e8c9");
      } else {
        circle(1320, 120, 62, "#e6b94f");
        ellipse(270, 145, 145, 32, "rgb(255 255 255 / 48%)");
        ellipse(1070, 230, 110, 24, "rgb(255 255 255 / 38%)");
      }
    }

    function drawFlower(x, y, scale = 1, color = "#e56f51") {
      line([[x, y], [x, y - 28 * scale]], "#39705a", 4 * scale);
      for (let petal = 0; petal < 5; petal += 1) {
        const angle = (petal / 5) * Math.PI * 2;
        circle(x + Math.cos(angle) * 10 * scale, y - 30 * scale + Math.sin(angle) * 10 * scale, 7 * scale, color);
      }
      circle(x, y - 30 * scale, 6 * scale, "#e7b83c");
    }

    function drawTree(x, groundY, scale = 1) {
      roundedRect(x - 18 * scale, groundY - 135 * scale, 36 * scale, 140 * scale, 8, "#80543a");
      circle(x - 42 * scale, groundY - 155 * scale, 62 * scale, "#487658");
      circle(x + 38 * scale, groundY - 164 * scale, 70 * scale, "#557f5d");
      circle(x, groundY - 220 * scale, 74 * scale, "#638a63");
    }

    function drawBall(x, y, radius, color = "#e56f51") {
      circle(x, y, radius, color, "rgb(24 32 27 / 20%)");
      context.beginPath();
      context.arc(x, y, radius * 0.6, -0.9, 0.9);
      context.strokeStyle = "rgb(255 255 255 / 60%)";
      context.lineWidth = Math.max(3, radius * 0.18);
      context.stroke();
    }

    function drawBone(x, y, scale = 1) {
      context.save();
      context.translate(x, y);
      context.rotate(-0.2);
      roundedRect(-42 * scale, -12 * scale, 84 * scale, 24 * scale, 12 * scale, "#f0dfbd");
      [[-42, -11], [-42, 11], [42, -11], [42, 11]].forEach(([cx, cy]) => circle(cx * scale, cy * scale, 16 * scale, "#f0dfbd"));
      context.restore();
    }

    function drawDuck(x, y, scale = 1, realDuck = false) {
      const body = realDuck ? "#d6c299" : "#e7b83c";
      ellipse(x, y, 42 * scale, 29 * scale, body);
      circle(x + 24 * scale, y - 27 * scale, 23 * scale, body);
      ellipse(x + 48 * scale, y - 25 * scale, 16 * scale, 7 * scale, "#e56f51");
      circle(x + 29 * scale, y - 32 * scale, 3 * scale, "#18201b");
    }

    function drawPool(x, y, width, height, plastic = false) {
      ellipse(x, y, width / 2, height / 2, plastic ? "#d95f55" : "#e7e0cd");
      ellipse(x, y - 5, width * 0.43, height * 0.34, "#62b6c2");
      context.strokeStyle = "rgb(255 255 255 / 48%)";
      context.lineWidth = 5;
      context.beginPath();
      context.arc(x, y - 5, width * 0.22, 0.1, 2.5);
      context.stroke();
    }

    function drawHouse(x, groundY, scale, state) {
      if (state.foundations) roundedRect(x, groundY - 28 * scale, 410 * scale, 32 * scale, 4, "#b4a28d");
      if (state.walls) roundedRect(x + 20 * scale, groundY - 260 * scale, 370 * scale, 238 * scale, 5, "#ead6b6", "#8c6d51");
      if (state.roof) {
        context.beginPath();
        context.moveTo(x - 15 * scale, groundY - 250 * scale);
        context.lineTo(x + 205 * scale, groundY - 410 * scale);
        context.lineTo(x + 425 * scale, groundY - 250 * scale);
        context.closePath();
        context.fillStyle = "#a8513f";
        context.fill();
      }
      if (state.windows) {
        const light = state.lights ? "#f1c765" : "#83b4bd";
        roundedRect(x + 65 * scale, groundY - 205 * scale, 82 * scale, 88 * scale, 4, light, "#496157");
        roundedRect(x + 260 * scale, groundY - 205 * scale, 82 * scale, 88 * scale, 4, light, "#496157");
        roundedRect(x + 169 * scale, groundY - 150 * scale, 72 * scale, 128 * scale, 5, "#56705e");
      }
      if (state.chimney) roundedRect(x + 300 * scale, groundY - 422 * scale, 52 * scale, 130 * scale, 4, "#895846");
      if (state.terrace) {
        roundedRect(x - 35 * scale, groundY - 24 * scale, 480 * scale, 34 * scale, 5, "#bd8f68");
        line([[x - 15 * scale, groundY - 60 * scale], [x + 425 * scale, groundY - 60 * scale]], "#7e5942", 7 * scale);
      }
    }

    function drawBoat(x, y, scale = 1, yacht = false) {
      context.beginPath();
      context.moveTo(x - 95 * scale, y);
      context.lineTo(x + 115 * scale, y);
      context.lineTo(x + 72 * scale, y + 58 * scale);
      context.lineTo(x - 60 * scale, y + 58 * scale);
      context.closePath();
      context.fillStyle = yacht ? "#f4f2e9" : "#ba654d";
      context.fill();
      if (yacht) {
        roundedRect(x - 32 * scale, y - 62 * scale, 112 * scale, 64 * scale, 5, "#f4f2e9");
        roundedRect(x - 16 * scale, y - 47 * scale, 74 * scale, 22 * scale, 3, "#5690a3");
        line([[x + 30 * scale, y - 62 * scale], [x + 30 * scale, y - 130 * scale]], "#4e625c", 5 * scale);
        context.beginPath();
        context.moveTo(x + 34 * scale, y - 126 * scale);
        context.lineTo(x + 90 * scale, y - 105 * scale);
        context.lineTo(x + 34 * scale, y - 86 * scale);
        context.closePath();
        context.fillStyle = "#e56f51";
        context.fill();
      } else {
        line([[x, y], [x, y - 105 * scale]], "#5c4b3f", 5 * scale);
        context.beginPath();
        context.moveTo(x + 5 * scale, y - 100 * scale);
        context.lineTo(x + 80 * scale, y - 35 * scale);
        context.lineTo(x + 5 * scale, y - 35 * scale);
        context.closePath();
        context.fillStyle = "#f0dfbd";
        context.fill();
      }
    }

    function drawBuilding(x, groundY, width, height, color, lit) {
      roundedRect(x, groundY - height, width, height, 5, color);
      const columns = Math.max(2, Math.floor(width / 42));
      const rows = Math.max(2, Math.floor(height / 55));
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          roundedRect(x + 13 + column * 40, groundY - height + 18 + row * 52, 18, 25, 2, lit && (row + column) % 3 !== 0 ? "#f1c765" : "#688b8e");
        }
      }
    }

    function polygon(points, color, stroke = "", strokeWidth = 4) {
      context.beginPath();
      points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
      context.closePath();
      context.fillStyle = color;
      context.fill();
      if (stroke) {
        context.strokeStyle = stroke;
        context.lineWidth = strokeWidth;
        context.stroke();
      }
    }

    function drawDistantHills(horizon, isNight, variant = 0) {
      const farColor = isNight ? "#314959" : ["#809b79", "#81928b", "#8f9d73"][variant % 3];
      const nearColor = isNight ? "#3d5a59" : ["#6d8d68", "#6f8772", "#778d62"][variant % 3];

      polygon([
        [0, horizon], [0, horizon - 85], [170, horizon - 175], [345, horizon - 65],
        [520, horizon - 205], [760, horizon - 58], [930, horizon - 160],
        [1180, horizon - 55], [1390, horizon - 190], [1600, horizon - 80], [1600, horizon],
      ], farColor);
      polygon([
        [0, horizon], [0, horizon - 35], [250, horizon - 105], [470, horizon - 25],
        [710, horizon - 125], [980, horizon - 28], [1240, horizon - 115],
        [1435, horizon - 42], [1600, horizon - 105], [1600, horizon],
      ], nearColor);
    }

    function drawBanner(x, y, scale, color, now) {
      const wave = reduceMotion ? 0 : Math.sin(now / 420 + x) * 8 * scale;
      line([[x, y], [x, y + 125 * scale]], "#4d5149", 7 * scale);
      polygon([
        [x + 3 * scale, y + 8 * scale],
        [x + 76 * scale + wave, y + 22 * scale],
        [x + 58 * scale + wave, y + 62 * scale],
        [x + 3 * scale, y + 51 * scale],
      ], color);
      circle(x + 34 * scale, y + 34 * scale, 8 * scale, "#f3dfaa");
    }

    function drawSmoke(x, y, scale, now, color = "rgb(238 232 215 / 58%)") {
      const drift = reduceMotion ? 0 : (now / 55) % 36;
      [0, 1, 2].forEach((index) => {
        circle(
          x + index * 14 * scale + drift * scale,
          y - index * 30 * scale,
          (18 + index * 7) * scale,
          color,
        );
      });
    }

    function drawCampfire(x, y, scale, now, isNight) {
      [
        [[x - 42 * scale, y + 14 * scale], [x + 42 * scale, y - 14 * scale]],
        [[x - 42 * scale, y - 14 * scale], [x + 42 * scale, y + 14 * scale]],
      ].forEach((log) => line(log, "#71472f", 17 * scale));
      const flicker = reduceMotion ? 0 : Math.sin(now / 95) * 10 * scale;
      polygon([
        [x, y - 85 * scale - flicker],
        [x + 34 * scale, y - 6 * scale],
        [x, y + 13 * scale],
        [x - 35 * scale, y - 6 * scale],
      ], "#e97842");
      polygon([
        [x, y - 52 * scale + flicker * 0.35],
        [x + 17 * scale, y - 4 * scale],
        [x, y + 5 * scale],
        [x - 16 * scale, y - 4 * scale],
      ], "#f2c34f");
      if (isNight) circle(x, y - 18 * scale, 105 * scale, "rgb(242 195 79 / 8%)");
    }

    function drawTent(x, groundY, scale = 1, color = "#d4a267") {
      polygon([
        [x, groundY],
        [x + 105 * scale, groundY - 145 * scale],
        [x + 215 * scale, groundY],
      ], color, "#78553e", 6 * scale);
      polygon([
        [x + 105 * scale, groundY - 145 * scale],
        [x + 105 * scale, groundY],
        [x + 215 * scale, groundY],
      ], "#bd8158");
      polygon([
        [x + 82 * scale, groundY],
        [x + 106 * scale, groundY - 70 * scale],
        [x + 132 * scale, groundY],
      ], "#493c32");
    }

    function drawPalisade(x, groundY, width, height, hasGate = false) {
      const postWidth = 34;
      const gap = 5;

      for (let postX = x; postX < x + width; postX += postWidth + gap) {
        const insideGate = hasGate && postX > x + width * 0.43 && postX < x + width * 0.59;
        if (insideGate) continue;
        polygon([
          [postX, groundY],
          [postX, groundY - height + 18],
          [postX + postWidth / 2, groundY - height],
          [postX + postWidth, groundY - height + 18],
          [postX + postWidth, groundY],
        ], "#89603e", "#60432f", 3);
      }

      if (hasGate) {
        const gateX = x + width * 0.42;
        const gateWidth = width * 0.19;
        line([[gateX, groundY], [gateX, groundY - height - 35]], "#5d4533", 20);
        line([[gateX + gateWidth, groundY], [gateX + gateWidth, groundY - height - 35]], "#5d4533", 20);
        line([[gateX, groundY - height - 25], [gateX + gateWidth, groundY - height - 25]], "#5d4533", 18);
        polygon([
          [gateX + 12, groundY],
          [gateX + 12, groundY - height + 15],
          [gateX + gateWidth / 2, groundY - height - 8],
          [gateX + gateWidth - 12, groundY - height + 15],
          [gateX + gateWidth - 12, groundY],
        ], "#765338", "#4f3b2e", 5);
      }
    }

    function drawCottage(x, groundY, scale = 1, wallColor = "#ddc79d") {
      roundedRect(x, groundY - 130 * scale, 200 * scale, 130 * scale, 5, wallColor, "#795a41");
      polygon([
        [x - 18 * scale, groundY - 125 * scale],
        [x + 100 * scale, groundY - 225 * scale],
        [x + 218 * scale, groundY - 125 * scale],
      ], "#9a5b3e", "#684532", 5 * scale);
      roundedRect(x + 82 * scale, groundY - 75 * scale, 42 * scale, 75 * scale, 5, "#57463a");
      roundedRect(x + 22 * scale, groundY - 92 * scale, 38 * scale, 42 * scale, 3, "#77a5aa", "#526b67");
      roundedRect(x + 145 * scale, groundY - 92 * scale, 38 * scale, 42 * scale, 3, "#77a5aa", "#526b67");
    }

    function drawVillager(x, groundY, scale, color, now, direction = 1) {
      const step = reduceMotion ? 0 : Math.sin(now / 180 + x) * 7 * scale;
      circle(x, groundY - 58 * scale, 19 * scale, "#d3a47c");
      polygon([
        [x - 24 * scale, groundY - 37 * scale],
        [x + 24 * scale, groundY - 37 * scale],
        [x + 32 * scale, groundY + 2 * scale],
        [x - 32 * scale, groundY + 2 * scale],
      ], color);
      line([[x - 12 * scale, groundY], [x - 18 * scale + step, groundY + 34 * scale]], "#4c453d", 8 * scale);
      line([[x + 12 * scale, groundY], [x + 18 * scale - step, groundY + 34 * scale]], "#4c453d", 8 * scale);
      line([[x + 20 * scale * direction, groundY - 24 * scale], [x + 43 * scale * direction, groundY - 4 * scale]], "#d3a47c", 7 * scale);
    }

    function drawFarm(x, y, width, height, rows = 5) {
      polygon([[x, y], [x + width, y - 55], [x + width, y + height - 55], [x, y + height]], "#8a6842", "#6d5438", 4);
      for (let row = 1; row < rows; row += 1) {
        const offset = (row / rows) * height;
        line([[x + 10, y + offset], [x + width - 10, y + offset - 55]], row % 2 ? "#b78b49" : "#75934f", 12);
      }
    }

    function drawWindmill(x, groundY, scale, now) {
      polygon([
        [x, groundY], [x + 35 * scale, groundY - 190 * scale],
        [x + 115 * scale, groundY - 190 * scale], [x + 150 * scale, groundY],
      ], "#d6c199", "#72573f", 5 * scale);
      polygon([
        [x + 22 * scale, groundY - 185 * scale],
        [x + 75 * scale, groundY - 250 * scale],
        [x + 128 * scale, groundY - 185 * scale],
      ], "#9b5e42");

      const rotation = reduceMotion ? 0.2 : now / 2400;
      context.save();
      context.translate(x + 75 * scale, groundY - 160 * scale);
      context.rotate(rotation);
      for (let blade = 0; blade < 4; blade += 1) {
        context.rotate(Math.PI / 2);
        roundedRect(0, -8 * scale, 105 * scale, 16 * scale, 2, "#eee1c4", "#745942");
      }
      circle(0, 0, 15 * scale, "#7c5a40");
      context.restore();
    }

    function drawMarketStall(x, groundY, scale = 1, color = "#d95f55") {
      line([[x, groundY], [x, groundY - 115 * scale]], "#69503d", 8 * scale);
      line([[x + 165 * scale, groundY], [x + 165 * scale, groundY - 115 * scale]], "#69503d", 8 * scale);
      roundedRect(x - 8 * scale, groundY - 65 * scale, 181 * scale, 65 * scale, 4, "#9a6847");
      for (let stripe = 0; stripe < 5; stripe += 1) {
        polygon([
          [x - 15 * scale + stripe * 38 * scale, groundY - 128 * scale],
          [x + 24 * scale + stripe * 38 * scale, groundY - 128 * scale],
          [x + 16 * scale + stripe * 38 * scale, groundY - 92 * scale],
          [x - 23 * scale + stripe * 38 * scale, groundY - 92 * scale],
        ], stripe % 2 ? "#f0dfbd" : color);
      }
    }

    function drawStoneWall(x, groundY, width, height, towers = false) {
      roundedRect(x, groundY - height, width, height, 3, "#b8ad96", "#776f61");
      for (let row = 0; row < Math.floor(height / 38); row += 1) {
        const offset = row % 2 ? 28 : 0;
        for (let stoneX = x + offset; stoneX < x + width; stoneX += 58) {
          context.strokeStyle = "rgb(94 86 72 / 24%)";
          context.lineWidth = 3;
          context.strokeRect(stoneX, groundY - height + row * 38, 56, 36);
        }
      }
      for (let battlementX = x; battlementX < x + width; battlementX += 62) {
        roundedRect(battlementX, groundY - height - 24, 38, 27, 2, "#aaa089");
      }
      if (towers) {
        [x - 30, x + width - 80].forEach((towerX) => {
          roundedRect(towerX, groundY - height - 105, 110, height + 105, 3, "#aaa089", "#71695d");
          for (let topX = towerX; topX < towerX + 110; topX += 42) roundedRect(topX, groundY - height - 132, 28, 30, 2, "#9d947f");
        });
      }
    }

    function drawLighthouse(x, groundY, scale, isNight) {
      polygon([
        [x, groundY], [x + 32 * scale, groundY - 250 * scale],
        [x + 104 * scale, groundY - 250 * scale], [x + 138 * scale, groundY],
      ], "#eee3cb", "#7e6b57", 6 * scale);
      roundedRect(x + 22 * scale, groundY - 292 * scale, 94 * scale, 52 * scale, 6, "#446d67");
      polygon([
        [x + 10 * scale, groundY - 292 * scale],
        [x + 69 * scale, groundY - 335 * scale],
        [x + 128 * scale, groundY - 292 * scale],
      ], "#b95746");
      circle(x + 69 * scale, groundY - 266 * scale, 17 * scale, isNight ? "#f2cc64" : "#94bdc0");
      if (isNight) {
        polygon([
          [x + 82 * scale, groundY - 282 * scale],
          [x + 410 * scale, groundY - 335 * scale],
          [x + 410 * scale, groundY - 225 * scale],
        ], "rgb(244 213 108 / 14%)");
      }
    }

    function drawFactory(x, groundY, scale, color, now, isNight) {
      roundedRect(x, groundY - 180 * scale, 285 * scale, 180 * scale, 4, color, "#594f48");
      polygon([
        [x, groundY - 180 * scale],
        [x + 65 * scale, groundY - 240 * scale],
        [x + 125 * scale, groundY - 180 * scale],
        [x + 190 * scale, groundY - 240 * scale],
        [x + 250 * scale, groundY - 180 * scale],
      ], color, "#594f48", 5 * scale);
      roundedRect(x + 225 * scale, groundY - 350 * scale, 48 * scale, 175 * scale, 3, "#78594c");
      drawSmoke(x + 250 * scale, groundY - 365 * scale, 0.8 * scale, now, "rgb(88 91 87 / 34%)");
      [35, 105, 175].forEach((windowX) => roundedRect(x + windowX * scale, groundY - 130 * scale, 42 * scale, 55 * scale, 2, isNight ? "#efc965" : "#71969b", "#544e48"));
    }

    function drawAlfie(now, placement, celebrating) {
      if (!alfieImage.complete || !alfieImage.naturalWidth) return;
      const breathing = reduceMotion ? 0 : Math.sin(now / 850) * 0.008;
      const bounce = celebrating && !reduceMotion ? Math.abs(Math.sin(now / 90)) * placement.size * 0.035 : 0;
      context.save();
      context.translate(placement.x + placement.size / 2, placement.y + placement.size / 2 - bounce);
      context.scale(1 + breathing, 1 - breathing);
      context.drawImage(alfieImage, -placement.size / 2, -placement.size / 2, placement.size, placement.size);
      context.restore();
    }

    function drawMicroDetails(era, totalMinutes) {
      const count = Math.min(48, Math.max(0, Math.floor((totalMinutes - era.start) / 25)));
      if (era.id <= 4) {
        for (let index = 0; index < count; index += 1) {
          const x = 70 + seeded(index, era.id + 4) * 1460;
          const y = 720 + seeded(index, era.id + 9) * 125;
          drawFlower(x, y, 0.45, ["#e56f51", "#f0c64c", "#8b6aa8"][index % 3]);
        }
      } else if (era.id <= 7) {
        for (let index = 0; index < count; index += 1) {
          circle(45 + seeded(index, era.id) * 1510, 690 + seeded(index, era.id + 3) * 150, 3 + seeded(index, 8) * 4, index % 2 ? "#f0c64c" : "#e56f51");
        }
      } else {
        for (let index = 0; index < count; index += 1) {
          circle(30 + seeded(index, 21) * 1540, 35 + seeded(index, 24) * 800, 2 + seeded(index, 26) * 4, index % 4 ? "#f5edcf" : "#e56f51");
        }
      }
    }

    function drawCorner(state) {
      const wall = context.createLinearGradient(0, 0, WIDTH, 610);
      wall.addColorStop(0, "#ddd5c6");
      wall.addColorStop(1, "#eee8dc");
      context.fillStyle = wall;
      context.fillRect(0, 0, WIDTH, 610);
      context.fillStyle = "#a87552";
      context.fillRect(0, 610, WIDTH, 290);
      for (let plank = 0; plank < 12; plank += 1) {
        line([[plank * 145, 610], [plank * 145 - 55, 900]], "rgb(91 59 43 / 18%)", 4);
      }
      context.fillStyle = "rgb(255 248 222 / 42%)";
      polygon([[910, 0], [1430, 0], [1110, 610], [700, 610]], "rgb(255 248 222 / 34%)");
      context.fillStyle = "#76523d";
      context.fillRect(0, 592, WIDTH, 24);

      // El mapa anticipa las eras futuras desde el refugio inicial.
      roundedRect(545, 95, 520, 300, 6, "#d9c7a1", "#7c6149");
      line([[600, 330], [690, 220], [780, 260], [885, 150], [1005, 245]], "#4f765f", 13);
      [600, 690, 780, 885, 1005].forEach((x, index) => circle(x, [330, 220, 260, 150, 245][index], 16, index === 0 ? "#e56f51" : "#6f806f"));
      roundedRect(1125, 170, 245, 220, 5, "#806047");
      [205, 275, 345].forEach((y) => line([[1145, y], [1350, y]], "#d6b47b", 12));

      roundedRect(185, 655, 660, 140, 42, state.has("better-blanket") ? "#55765e" : "#70836a");
      if (state.has("small-bed")) {
        context.strokeStyle = "#365b49";
        context.lineWidth = 18;
        context.beginPath();
        context.roundRect(155, 625, 720, 205, 52);
        context.stroke();
      }
      ellipse(1125, 740, 92, 37, "#bf563f");
      ellipse(1125, 722, 82, 32, state.has("better-bowl") ? "#d9a84e" : "#d97a5d");
      if (state.has("better-bowl")) ellipse(1125, 716, 58, 18, "#7f5135");
      if (state.has("first-ball")) drawBall(1000, 798, 38);
      if (state.has("second-ball")) drawBall(1265, 815, 31, "#39705a");
      if (state.has("toy-bone")) drawBone(1390, 790);
      if (state.has("rubber-duck")) drawDuck(1265, 660);
      if (state.has("warm-lamp")) {
        line([[105, 630], [105, 310]], "#365b49", 18);
        polygon([[28, 320], [177, 320], [142, 210], [62, 210]], "#d9b44a");
        circle(104, 330, 130, "rgb(240 202 97 / 8%)");
      }
      if (state.has("patio-door")) {
        roundedRect(1370, 145, 190, 470, 5, "#365b49");
        roundedRect(1392, 170, 146, 445, 3, state.isNight ? "#314f60" : "#8fc1c5");
        polygon([[1392, 430], [1460, 340], [1538, 430]], state.isNight ? "#405c57" : "#62865f");
      }
      drawAlfie(state.now, { x: 230, y: 350, size: 510 }, state.celebrating);
    }

    function drawPatio(state) {
      drawSky(state.isNight, 430);
      drawDistantHills(445, state.isNight, 0);
      context.fillStyle = state.has("first-lawn") ? "#6f955f" : "#a98d61";
      context.fillRect(0, 430, WIDTH, 470);
      polygon([[635, 900], [720, 525], [890, 525], [1010, 900]], "#c7af83");
      drawPalisade(0, 545, WIDTH, 145, state.has("garden-gate"));
      drawTent(95, 735, 1.05, "#d4a267");
      drawTent(1290, 675, 0.75, "#71917b");
      drawBanner(735, 400, 0.95, "#d25f49", state.now);
      drawCampfire(815, 725, 0.9, state.now, state.isNight);

      line([[350, 735], [510, 735]], "#71472f", 28);
      [375, 420, 465].forEach((x) => circle(x, 723, 18, "#9a6b43", "#5e432e"));
      if (state.has("plastic-pool")) drawPool(1130, 785, 300, 110, true);
      if (state.has("garden-hose")) line([[1280, 840], [1435, 780], [1395, 700], [1510, 640]], "#356a52", 15);
      if (state.has("shade-awning")) drawMarketStall(1120, 690, 0.9, "#d89a42");
      if (state.has("small-hammock")) line([[1230, 655], [1325, 725], [1445, 645]], "#eee3cc", 24);
      if (state.has("butterflies")) {
        ellipse(1010, 470, 16, 9, "#e56f51", 0.6);
        ellipse(1038, 470, 16, 9, "#e56f51", -0.6);
      }
      if (state.has("patio-flowers")) {
        [55, 520, 1060, 1510].forEach((x, index) => drawFlower(x, 830 - index * 20, 0.8, index % 2 ? "#f0c64c" : "#e56f51"));
      }
      if (state.has("first-lawn")) drawVillager(1040, 690, 0.72, "#3e785e", state.now);
      if (state.has("shade-awning")) drawVillager(1450, 770, 0.66, "#ad5b49", state.now, -1);
      drawBall(555, 815, 32);
      drawAlfie(state.now, { x: 430, y: 535, size: 285 }, state.celebrating);
    }

    function drawGarden(state) {
      drawSky(state.isNight, 390);
      drawDistantHills(415, state.isNight, 2);
      context.fillStyle = "#71945d";
      context.fillRect(0, 390, WIDTH, 510);
      drawCottage(70, 595, 0.72, "#dfc38f");
      drawCottage(360, 615, 0.62, "#d8b88a");
      drawCottage(1240, 585, 0.66, "#e2cda5");
      polygon([[610, 900], [720, 575], [880, 575], [1030, 900]], "#d3bd94");
      line([[0, 785], [420, 735], [760, 795]], "#c9b084", 48);

      if (state.has("first-tree")) drawTree(255, 700, 0.95);
      if (state.has("vegetable-patch")) {
        drawFarm(1080, 690, 410, 155, 6);
        drawWindmill(1370, 630, 0.72, state.now);
      }
      if (state.has("garden-bench")) {
        roundedRect(1015, 610, 230, 38, 5, "#9a6847");
        line([[1045, 645], [1030, 715], [1200, 645], [1218, 715]], "#69503d", 12);
      }
      if (state.has("small-fountain")) {
        ellipse(820, 700, 135, 40, "#c6c2b4");
        ellipse(820, 692, 108, 27, "#74b7c0");
        roundedRect(798, 590, 44, 100, 8, "#c6c2b4");
        circle(820, 575, 36, "#d2cec0");
      }
      if (state.has("duck-pond")) drawPool(345, 805, 440, 125);
      if (state.has("real-duck")) drawDuck(355, 765, 0.7, true);
      if (state.has("alfie-kennel")) {
        roundedRect(1020, 470, 185, 165, 5, "#c78055");
        polygon([[995, 480], [1112, 375], [1230, 480]], "#814b3c");
        roundedRect(1080, 545, 64, 90, 30, "#45392f");
      }
      if (state.has("house-foundations")) {
        roundedRect(520, 560, 330, 40, 4, "#a9a18e");
        line([[545, 555], [545, 425], [820, 555], [820, 425], [545, 440], [820, 440]], "#896345", 10);
      }
      drawVillager(570, 735, 0.72, "#b85f49", state.now);
      if (state.has("small-fountain")) drawVillager(980, 755, 0.65, "#4d7780", state.now, -1);
      drawBanner(925, 505, 0.72, "#d9a33f", state.now);
      drawAlfie(state.now, { x: 700, y: 625, size: 220 }, state.celebrating);
    }

    function drawHome(state) {
      drawSky(state.isNight, 360);
      drawDistantHills(390, state.isNight, 1);
      context.fillStyle = "#718c5d";
      context.fillRect(0, 360, WIDTH, 540);
      polygon([[520, 900], [635, 535], [965, 535], [1100, 900]], "#b9ad98", "#918878", 5);
      for (let y = 610; y < 900; y += 60) line([[545 + (y - 610) * 0.2, y], [1060 - (y - 610) * 0.18, y]], "rgb(91 82 70 / 22%)", 4);
      drawCottage(80, 610, 0.66, "#d4b98b");
      drawCottage(1280, 625, 0.72, "#dfc9a1");
      drawHouse(520, 640, 0.95, {
        foundations: state.has("house-foundations"),
        walls: state.has("house-walls"),
        roof: state.has("house-roof"),
        windows: state.has("house-windows"),
        chimney: state.has("house-chimney"),
        terrace: state.has("house-terrace"),
        lights: state.has("interior-lights") && state.isNight,
      });
      if (state.has("house-chimney")) drawSmoke(830, 220, 0.8, state.now);
      if (state.has("house-terrace")) {
        drawMarketStall(250, 720, 0.78, "#c8614e");
        drawMarketStall(1120, 735, 0.72, "#4f7b68");
      }
      if (state.has("interior-lights")) {
        [455, 800, 1130].forEach((x) => {
          line([[x, 725], [x, 625]], "#45564d", 7);
          circle(x, 615, 16, state.isNight ? "#f2cc64" : "#d7c9a5");
        });
      }
      if (state.has("estate-path")) drawStoneWall(0, 490, WIDTH, 74, false);
      drawBanner(480, 470, 0.72, "#416f5a", state.now);
      drawVillager(390, 790, 0.72, "#c36d4e", state.now);
      drawVillager(1120, 785, 0.65, "#5b7285", state.now, -1);
      drawAlfie(state.now, { x: 665, y: 665, size: 205 }, state.celebrating);
    }

    function drawEstate(state) {
      drawSky(state.isNight, 300);
      drawDistantHills(325, state.isNight, 2);
      context.fillStyle = "#6d8c59";
      context.fillRect(0, 300, WIDTH, 600);
      drawStoneWall(0, 470, WIDTH, 112, state.has("estate-land"));
      polygon([[560, 900], [690, 455], [910, 455], [1080, 900]], "#c8b998", "#9b907b", 5);
      drawHouse(540, 600, 0.68, { foundations: true, walls: true, roof: true, windows: true, chimney: true, terrace: true, lights: state.isNight });
      drawTree(240, 610, 0.72);
      drawTree(1220, 575, 0.66);
      drawBanner(505, 395, 0.75, "#b95443", state.now);
      drawBanner(1020, 395, 0.75, "#b95443", state.now);
      drawPool(935, 735, state.has("large-pool") ? 420 : 220, state.has("large-pool") ? 110 : 68, !state.has("large-pool"));
      if (state.has("greenhouse")) {
        roundedRect(1185, 590, 260, 165, 4, "rgb(189 224 205 / 72%)", "#56806b");
        line([[1185, 590], [1315, 495], [1445, 590]], "#56806b", 8);
        for (let x = 1220; x < 1425; x += 55) line([[x, 600], [x, 740]], "rgb(70 112 91 / 42%)", 4);
      }
      if (state.has("guest-kennel")) drawCottage(145, 735, 0.62, "#d79a66");
      if (state.has("convertible")) {
        roundedRect(1250, 800, 230, 62, 25, "#e56f51");
        roundedRect(1310, 758, 100, 48, 12, "#7fa9ac");
        circle(1295, 860, 25, "#303b38");
        circle(1440, 860, 25, "#303b38");
      }
      if (state.has("estate-lamps")) {
        [430, 655, 950, 1175].forEach((x) => {
          line([[x, 690], [x, 565]], "#385246", 8);
          circle(x, 555, 17, state.isNight ? "#f1c765" : "#d8cfad");
        });
      }
      if (state.has("coast-reveal")) {
        context.fillStyle = state.isNight ? "#315f78" : "#5ba6b7";
        context.fillRect(1515, 300, 85, 600);
        for (let y = 380; y < 870; y += 70) line([[1530, y], [1590, y + 12]], "rgb(255 255 255 / 32%)", 4);
      }
      drawVillager(420, 760, 0.62, "#4e7461", state.now);
      drawAlfie(state.now, { x: 710, y: 645, size: 205 }, state.celebrating);
    }

    function drawCoast(state) {
      drawSky(state.isNight, 310);
      drawDistantHills(335, state.isNight, 1);
      context.fillStyle = "#69875b";
      context.fillRect(0, 310, 880, 590);
      context.fillStyle = "#dfc282";
      context.fillRect(790, 310, 285, 590);
      context.fillStyle = state.isNight ? "#315f78" : "#4d99b2";
      context.fillRect(1040, 310, 560, 590);
      const waveShift = reduceMotion ? 0 : Math.sin(state.now / 500) * 18;
      for (let y = 390; y < 890; y += 64) line([[1070 + waveShift, y], [1560 - waveShift, y + 16]], "rgb(255 255 255 / 30%)", 5);

      drawCottage(180, 610, 0.72, "#d9bd8c");
      drawLighthouse(825, 610, 0.72, state.isNight);
      roundedRect(470, 580, 265, 170, 5, "#b87954", "#74513d");
      polygon([[445, 585], [603, 485], [760, 585]], "#7f503c");
      [520, 600, 680].forEach((x) => roundedRect(x, 630, 38, 42, 2, state.isNight ? "#efc965" : "#6c979e"));
      if (state.has("palm-trees")) {
        [760, 975].forEach((x) => {
          line([[x, 690], [x + 28, 470]], "#826047", 20);
          for (let leaf = 0; leaf < 6; leaf += 1) {
            const angle = (leaf / 6) * Math.PI * 2;
            line([[x + 28, 470], [x + 28 + Math.cos(angle) * 90, 470 + Math.sin(angle) * 45]], "#39705a", 14);
          }
        });
      }
      if (state.has("wooden-dock")) {
        context.fillStyle = "#936342";
        context.fillRect(965, 625, 460, 58);
        for (let x = 990; x < 1425; x += 58) context.fillRect(x, 675, 14, 125);
      }
      if (state.has("small-boat")) drawBoat(1270, 505, 0.72);
      if (state.has("alfie-yacht")) drawBoat(1390, 775, 1.05, true);
      if (state.has("snack-bar")) drawMarketStall(560, 790, 0.9, "#d95f55");
      if (state.has("city-gates")) drawStoneWall(0, 520, 285, 105, true);
      [
        [715, 785, "#9b6846"], [755, 815, "#b0804e"], [500, 810, "#8d5d41"],
      ].forEach(([x, y, color]) => roundedRect(x, y, 62, 52, 4, color, "#674a38"));
      line([[1210, 185], [1240, 170], [1270, 185]], state.isNight ? "#cbd1c8" : "#4f6770", 5);
      line([[1390, 235], [1420, 220], [1450, 235]], state.isNight ? "#cbd1c8" : "#4f6770", 5);
      drawVillager(455, 745, 0.62, "#3d7080", state.now);
      drawAlfie(state.now, { x: 660, y: 675, size: 175 }, state.celebrating);
    }

    function drawCity(state) {
      drawSky(state.isNight, 275);
      const buildings = [
        [35, 495, 170, 250, "#b66e57"], [220, 495, 140, 335, "#bf965f"],
        [375, 495, 190, 280, "#688982"], [585, 495, 145, 390, "#a85d50"],
        [750, 495, 195, 305, "#c3a16e"], [970, 495, 150, 365, "#5e8088"],
        [1140, 495, 185, 275, "#ad705f"], [1345, 495, 220, 350, "#8f765f"],
      ];
      buildings.forEach(([x, ground, width, height, color]) => drawBuilding(x, ground, width, height, color, state.isNight));
      drawFactory(70, 650, 0.75, "#8b7062", state.now, state.isNight);
      drawFactory(1215, 650, 0.72, "#7a7f73", state.now + 700, state.isNight);
      context.fillStyle = "#595c59";
      context.fillRect(0, 650, WIDTH, 250);
      context.fillStyle = "#bcb5a7";
      context.fillRect(0, 690, WIDTH, 82);
      for (let x = 0; x < WIDTH; x += 110) context.fillRect(x, 730, 62, 8);
      line([[0, 825], [1600, 825]], "#303633", 8);
      line([[0, 858], [1600, 858]], "#303633", 8);
      for (let x = 20; x < WIDTH; x += 70) line([[x, 815], [x + 30, 870]], "#6c6258", 7);

      if (state.has("city-park")) {
        roundedRect(370, 535, 330, 150, 12, "#5d865c");
        drawTree(435, 675, 0.38);
        drawTree(625, 675, 0.34);
      }
      if (state.has("city-train")) {
        const trainOffset = reduceMotion ? 0 : (state.now / 20) % 420;
        const trainX = 510 + trainOffset;
        roundedRect(trainX, 780, 360, 70, 12, "#e1ad3f");
        [trainX + 45, trainX + 130, trainX + 215].forEach((x) => roundedRect(x, 792, 52, 27, 3, "#4c7d86"));
        circle(trainX + 60, 850, 20, "#252c2a");
        circle(trainX + 300, 850, 20, "#252c2a");
      }
      if (state.has("city-theatre")) {
        roundedRect(1030, 520, 325, 175, 5, "#e0caa4");
        polygon([[1005, 525], [1192, 430], [1380, 525]], "#9d654c");
        for (let x = 1070; x < 1330; x += 65) roundedRect(x, 545, 24, 145, 3, "#99836a");
      }
      if (state.has("heroic-statue")) {
        roundedRect(760, 615, 150, 78, 5, "#c5b99f");
        roundedRect(795, 500, 80, 120, 8, "#aaa38f");
        circle(835, 465, 42, "#aaa38f");
        line([[810, 520], [765, 570], [860, 520], [915, 560]], "#aaa38f", 26);
      }
      if (state.has("palace-foundations")) roundedRect(1390, 760, 180, 35, 4, "#d5c39e");
      [410, 730, 1040, 1380].forEach((x, index) => {
        line([[x, 720], [x, 620]], "#333f3a", 7);
        circle(x, 610, 15, state.isNight ? "#f0c45c" : "#d0c5a8");
        if (index % 2 === 0) drawBanner(x + 18, 580, 0.48, "#c65e49", state.now);
      });
      drawAlfie(state.now, { x: 875, y: 640, size: 155 }, state.celebrating);
    }

    function drawKingdom(state) {
      drawSky(state.isNight, 255);
      drawDistantHills(285, state.isNight, 0);
      context.fillStyle = "#6f8c59";
      context.fillRect(0, 255, WIDTH, 645);
      drawStoneWall(0, 430, WIDTH, 110, true);
      polygon([[610, 900], [720, 405], [900, 405], [1050, 900]], "#d2c39f", "#9e9177", 5);
      for (let y = 520; y < 900; y += 62) line([[700 - (y - 520) * 0.15, y], [930 + (y - 520) * 0.22, y]], "rgb(103 91 70 / 22%)", 4);

      if (state.has("alfie-palace")) {
        roundedRect(80, 330, 500, 345, 5, "#e4d1aa", "#88755f");
        [95, 495].forEach((x) => {
          roundedRect(x, 235, 82, 440, 4, "#d7c098", "#85715b");
          polygon([[x - 15, 235], [x + 41, 145], [x + 97, 235]], "#a64f3e");
        });
        for (let x = 215; x < 500; x += 92) roundedRect(x, 390, 44, 78, 18, state.isNight ? "#f1c765" : "#78a2a7");
      } else {
        roundedRect(95, 625, 470, 45, 4, "#a99f8c");
        line([[125, 620], [125, 390], [535, 620], [535, 390], [125, 410], [535, 410]], "#8b6748", 12);
      }
      if (state.has("monumental-fountain")) {
        ellipse(835, 700, 180, 60, "#d5cfbf");
        ellipse(835, 690, 148, 42, "#62aebc");
        line([[835, 670], [835, 510]], "#87cad1", 17);
        circle(835, 500, 32, "#d5cfbf");
      }
      if (state.has("cathedral-facade")) {
        roundedRect(1080, 350, 405, 370, 5, "#c9b69a", "#84745f");
        roundedRect(1238, 520, 90, 200, 42, "#424943");
        if (state.has("cathedral-window")) {
          circle(1283, 445, 58, "#527f87", "#ead39d");
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) line([[1283, 445], [1283 + Math.cos(angle) * 54, 445 + Math.sin(angle) * 54]], "#ead39d", 4);
        }
        if (state.has("cathedral-towers")) {
          [1100, 1390].forEach((x) => {
            roundedRect(x, 190, 75, 260, 4, "#c9b69a", "#84745f");
            polygon([[x - 12, 190], [x + 38, 92], [x + 87, 190]], "#82705b");
          });
        }
      }
      [35, 625, 1015, 1530].forEach((x, index) => drawBanner(x, 420, 0.62, index % 2 ? "#d0a23f" : "#b95143", state.now));
      if (state.has("launch-pad")) {
        ellipse(1510, 795, 86, 28, "#a9aaa3");
        line([[1510, 765], [1510, 560]], "#b9bab2", 17);
        polygon([[1480, 600], [1510, 535], [1540, 600]], "#e7e3d9");
      }
      drawVillager(650, 790, 0.58, "#506f82", state.now);
      drawVillager(1020, 770, 0.56, "#ad5b49", state.now, -1);
      drawAlfie(state.now, { x: 760, y: 690, size: 150 }, state.celebrating);
    }

    function drawUniverse(state) {
      const space = context.createLinearGradient(0, 0, WIDTH, HEIGHT);
      space.addColorStop(0, "#10182b");
      space.addColorStop(0.55, "#172943");
      space.addColorStop(1, "#243750");
      context.fillStyle = space;
      context.fillRect(0, 0, WIDTH, HEIGHT);
      for (let index = 0; index < 120; index += 1) {
        const twinkle = reduceMotion ? 0 : Math.sin(state.now / 420 + index) * 0.8;
        circle(15 + seeded(index, 32) * 1570, 15 + seeded(index, 33) * 865, 1.5 + seeded(index, 34) * 3 + twinkle, index % 7 ? "#f4edd5" : "#83b8cf");
      }

      context.strokeStyle = "rgb(156 190 208 / 18%)";
      context.lineWidth = 4;
      [260, 420, 590].forEach((radius) => {
        context.beginPath();
        context.ellipse(810, 450, radius, radius * 0.36, -0.3, 0, Math.PI * 2);
        context.stroke();
      });
      circle(215, 705, 265, "#6f8c78");
      polygon([[0, 705], [120, 570], [245, 625], [390, 520], [480, 900], [0, 900]], "#526d61");
      for (let index = 0; index < 18; index += 1) circle(55 + seeded(index, 42) * 330, 620 + seeded(index, 43) * 210, 3 + seeded(index, 44) * 5, "#d7c76d");

      circle(1310, 240, 138, "#c6c2b4");
      circle(1255, 202, 26, "#a5a194");
      circle(1360, 285, 38, "#a5a194");
      if (state.has("alfie-rocket")) {
        roundedRect(655, 270, 112, 300, 52, "#ece8dd");
        polygon([[655, 320], [711, 205], [767, 320]], "#e56f51");
        circle(711, 375, 29, "#5aa1b1", "#d5cba8");
        const flame = reduceMotion ? 0 : Math.sin(state.now / 80) * 22;
        polygon([[675, 570], [711, 660 + flame], [747, 570]], "#e6b94f");
        polygon([[690, 570], [711, 625 - flame * 0.3], [732, 570]], "#e87942");
      }
      if (state.has("lunar-base")) {
        ellipse(1305, 500, 190, 72, "#d8d5c9");
        roundedRect(1160, 435, 290, 95, 42, "#d8d5c9", "#858b8b");
        roundedRect(1250, 438, 112, 45, 12, "#5d8e9c");
        [1190, 1420].forEach((x) => line([[x, 475], [x - 35, 560]], "#8f9491", 9));
      }
      if (state.has("space-station")) {
        roundedRect(835, 125, 265, 72, 18, "#c6c8c4", "#7b8585");
        roundedRect(725, 95, 100, 132, 5, "#477a99");
        roundedRect(1110, 95, 100, 132, 5, "#477a99");
        line([[825, 160], [725, 160], [1100, 160], [1210, 160]], "#9aa19e", 10);
      }
      if (state.has("alfie-planet")) {
        circle(1000, 745, 98, "#b96f62");
        context.strokeStyle = "#e2c689";
        context.lineWidth = 18;
        context.beginPath();
        context.ellipse(1000, 745, 160, 45, -0.2, 0, Math.PI * 2);
        context.stroke();
      }
      if (state.has("alfie-constellation")) {
        const stars = [[350, 170], [425, 95], [520, 145], [550, 245], [460, 292], [370, 240]];
        line(stars, "rgb(241 232 191 / 48%)", 3);
        stars.forEach(([x, y]) => circle(x, y, 8, "#f1e8bf"));
      }
      drawBall(1190, 650, 23, "#e56f51");
      drawAlfie(state.now, { x: 1135, y: 500, size: 180 }, state.celebrating);
      context.strokeStyle = "rgb(203 229 235 / 58%)";
      context.lineWidth = 7;
      context.beginPath();
      context.ellipse(1225, 620, 155, 122, 0, Math.PI, Math.PI * 2);
      context.stroke();
    }

    const sceneDrawers = [drawCorner, drawPatio, drawGarden, drawHome, drawEstate, drawCoast, drawCity, drawKingdom, drawUniverse];

    function draw(state) {
      context.clearRect(0, 0, WIDTH, HEIGHT);
      const drawer = sceneDrawers[state.viewedEra.id] || drawUniverse;
      drawer(state);
      drawMicroDetails(state.viewedEra, state.totalMinutes);

      if (state.celebrating) {
        const colors = ["#e56f51", "#286443", "#d9b44a", "#f0dfbd"];
        for (let index = 0; index < 24; index += 1) {
          const angle = index * 1.7;
          const distance = 90 + ((state.now / 6 + index * 37) % 240);
          context.fillStyle = colors[index % colors.length];
          context.fillRect(800 + Math.cos(angle) * distance, 420 + Math.sin(angle) * distance * 0.65, 10, 18);
        }
      }
    }

    return { draw };
  }

  window.AlfieWorldScenes = { createRenderer };
})();
