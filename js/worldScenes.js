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
      context.fillStyle = "#e7e1d5";
      context.fillRect(0, 0, WIDTH, 610);
      context.fillStyle = "#b9825e";
      context.fillRect(0, 610, WIDTH, 290);
      context.fillStyle = "rgb(255 248 222 / 36%)";
      context.beginPath();
      context.moveTo(930, 0);
      context.lineTo(1410, 0);
      context.lineTo(1120, 610);
      context.lineTo(710, 610);
      context.closePath();
      context.fill();
      context.fillStyle = "#76523d";
      context.fillRect(0, 592, WIDTH, 24);
      roundedRect(200, 650, 710, 145, 46, state.has("better-blanket") ? "#55765e" : "#70836a");
      if (state.has("small-bed")) {
        context.strokeStyle = "#365b49";
        context.lineWidth = 18;
        context.beginPath();
        context.roundRect(165, 625, 780, 205, 54);
        context.stroke();
      }
      ellipse(1135, 738, 92, 37, "#bf563f");
      ellipse(1135, 720, 82, 32, state.has("better-bowl") ? "#d9a84e" : "#d97a5d");
      if (state.has("better-bowl")) ellipse(1135, 716, 58, 18, "#7f5135");
      if (state.has("first-ball")) drawBall(1040, 790, 38);
      if (state.has("second-ball")) drawBall(1270, 815, 31, "#39705a");
      if (state.has("toy-bone")) drawBone(1380, 785);
      if (state.has("rubber-duck")) drawDuck(1265, 655);
      if (state.has("warm-lamp")) {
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
      if (state.has("patio-door")) {
        roundedRect(1300, 160, 235, 455, 6, "#365b49");
        roundedRect(1322, 184, 191, 431, 3, "#a9cdb6");
      }
      drawAlfie(state.now, { x: 160, y: 245, size: 760 }, state.celebrating);
    }

    function drawPatio(state) {
      drawSky(state.isNight, 520);
      context.fillStyle = state.has("first-lawn") ? "#6f955f" : "#b99568";
      context.fillRect(0, 520, WIDTH, 380);
      context.fillStyle = "#d8c6a8";
      context.fillRect(0, 430, WIDTH, 105);
      roundedRect(70, 250, 290, 285, 4, "#365b49");
      roundedRect(92, 274, 246, 261, 2, "#7c5945");
      if (state.has("plastic-pool")) drawPool(1080, 735, 360, 125, true);
      if (state.has("garden-hose")) line([[1350, 790], [1430, 740], [1390, 660], [1460, 600]], "#356a52", 18);
      if (state.has("shade-awning")) {
        line([[1180, 535], [1180, 705], [1510, 535], [1510, 705]], "#76523d", 12);
        context.fillStyle = "#e0bb72";
        context.fillRect(1155, 520, 380, 45);
      }
      if (state.has("small-hammock")) {
        line([[1240, 610], [1330, 685], [1435, 610]], "#eee3cc", 24);
      }
      if (state.has("garden-gate")) {
        roundedRect(1480, 380, 110, 240, 4, "#4e7458");
        line([[1500, 410], [1500, 600], [1570, 410], [1570, 600]], "#b9d0b5", 8);
      }
      if (state.has("butterflies")) {
        ellipse(930, 430, 16, 9, "#e56f51", 0.6);
        ellipse(958, 430, 16, 9, "#e56f51", -0.6);
      }
      drawBall(680, 790, 35);
      drawAlfie(state.now, { x: 370, y: 405, size: 470 }, state.celebrating);
    }

    function drawGarden(state) {
      drawSky(state.isNight, 445);
      context.fillStyle = "#6f955f";
      context.fillRect(0, 445, WIDTH, 455);
      line([[0, 765], [520, 690], [920, 760], [1600, 670]], "#d5c09c", 70);
      if (state.has("first-tree")) drawTree(250, 680, 1.2);
      if (state.has("garden-bench")) {
        roundedRect(1040, 590, 260, 45, 5, "#9a6847");
        line([[1070, 630], [1050, 720], [1270, 630], [1290, 720]], "#69503d", 14);
      }
      if (state.has("small-fountain")) {
        ellipse(820, 690, 145, 42, "#c6c2b4");
        ellipse(820, 681, 115, 28, "#74b7c0");
        roundedRect(797, 565, 46, 115, 8, "#c6c2b4");
        circle(820, 550, 42, "#d2cec0");
      }
      if (state.has("vegetable-patch")) {
        roundedRect(1280, 710, 250, 120, 12, "#765039");
        for (let index = 0; index < 6; index += 1) circle(1310 + index * 38, 746 + (index % 2) * 32, 13, "#c95142");
      }
      if (state.has("duck-pond")) drawPool(530, 765, 430, 125);
      if (state.has("real-duck")) drawDuck(530, 725, 0.7, true);
      if (state.has("alfie-kennel")) {
        roundedRect(1320, 450, 210, 200, 5, "#c78055");
        context.beginPath();
        context.moveTo(1290, 465);
        context.lineTo(1425, 350);
        context.lineTo(1560, 465);
        context.closePath();
        context.fillStyle = "#814b3c";
        context.fill();
        roundedRect(1390, 535, 70, 115, 34, "#45392f");
      }
      if (state.has("house-foundations")) roundedRect(45, 730, 430, 48, 5, "#b6a48c");
      drawAlfie(state.now, { x: 570, y: 410, size: 390 }, state.celebrating);
    }

    function drawHome(state) {
      drawSky(state.isNight, 500);
      context.fillStyle = "#70945e";
      context.fillRect(0, 500, WIDTH, 400);
      line([[0, 850], [510, 680], [1020, 770], [1600, 670]], "#d8c39d", 85);
      drawTree(140, 690, 0.95);
      drawHouse(520, 690, 1.45, {
        foundations: state.has("house-foundations"),
        walls: state.has("house-walls"),
        roof: state.has("house-roof"),
        windows: state.has("house-windows"),
        chimney: state.has("house-chimney"),
        terrace: state.has("house-terrace"),
        lights: state.has("interior-lights") && state.isNight,
      });
      drawPool(1335, 760, 300, 85, true);
      roundedRect(165, 650, 205, 155, 35, "#55765e");
      drawBall(340, 800, 24);
      drawAlfie(state.now, { x: 105, y: 525, size: 310 }, state.celebrating);
    }

    function drawEstate(state) {
      drawSky(state.isNight, 340);
      context.fillStyle = "#6d945f";
      context.fillRect(0, 340, WIDTH, 560);
      line([[0, 790], [390, 650], [785, 720], [1160, 550], [1600, 610]], "#d7c39d", 62);
      drawHouse(450, 565, 0.72, { foundations: true, walls: true, roof: true, windows: true, chimney: true, terrace: true, lights: state.isNight });
      drawTree(210, 580, 0.72);
      drawTree(1150, 495, 0.62);
      drawPool(920, 690, state.has("large-pool") ? 460 : 210, state.has("large-pool") ? 125 : 70, !state.has("large-pool"));
      if (state.has("greenhouse")) {
        roundedRect(1190, 580, 260, 170, 4, "rgb(189 224 205 / 72%)", "#56806b");
        line([[1190, 580], [1320, 490], [1450, 580]], "#56806b", 8);
      }
      if (state.has("guest-kennel")) {
        roundedRect(150, 640, 180, 135, 4, "#d79a66");
        line([[130, 640], [240, 560], [350, 640]], "#8d4d3f", 30);
      }
      if (state.has("convertible")) {
        roundedRect(1270, 790, 230, 62, 25, "#e56f51");
        roundedRect(1330, 750, 100, 48, 12, "#7fa9ac");
        circle(1315, 850, 25, "#303b38");
        circle(1460, 850, 25, "#303b38");
      }
      if (state.has("estate-lamps")) {
        [400, 720, 1050].forEach((x) => {
          line([[x, 640], [x, 530]], "#385246", 9);
          circle(x, 520, 18, state.isNight ? "#f1c765" : "#d8cfad");
        });
      }
      if (state.has("coast-reveal")) {
        context.fillStyle = "#5ba6b7";
        context.fillRect(1510, 340, 90, 560);
      }
      drawAlfie(state.now, { x: 710, y: 475, size: 235 }, state.celebrating);
    }

    function drawCoast(state) {
      drawSky(state.isNight, 330);
      context.fillStyle = "#6d955f";
      context.fillRect(0, 330, 920, 570);
      context.fillStyle = "#e2c584";
      context.fillRect(840, 330, 230, 570);
      context.fillStyle = state.isNight ? "#315f78" : "#529eb4";
      context.fillRect(1060, 330, 540, 570);
      for (let y = 430; y < 880; y += 75) line([[1100, y], [1570, y + 18]], "rgb(255 255 255 / 34%)", 5);
      drawHouse(280, 540, 0.52, { foundations: true, walls: true, roof: true, windows: true, chimney: true, terrace: true, lights: state.isNight });
      drawPool(470, 715, 250, 72);
      if (state.has("palm-trees")) {
        [900, 1000].forEach((x, index) => {
          line([[x, 640], [x + 28, 430]], "#826047", 20);
          for (let leaf = 0; leaf < 6; leaf += 1) {
            const angle = (leaf / 6) * Math.PI * 2;
            line([[x + 28, 430], [x + 28 + Math.cos(angle) * 90, 430 + Math.sin(angle) * 45]], "#39705a", 14);
          }
        });
      }
      if (state.has("wooden-dock")) {
        context.fillStyle = "#9a6d4a";
        context.fillRect(970, 620, 430, 58);
        for (let x = 1000; x < 1400; x += 58) context.fillRect(x, 665, 14, 115);
      }
      if (state.has("small-boat")) drawBoat(1280, 520, 0.75);
      if (state.has("alfie-yacht")) drawBoat(1370, 765, 1.18, true);
      if (state.has("snack-bar")) {
        roundedRect(650, 555, 210, 150, 5, "#f0d6a9");
        context.fillStyle = "#e56f51";
        context.fillRect(625, 535, 260, 38);
      }
      if (state.has("city-gates")) {
        roundedRect(25, 380, 75, 235, 4, "#d1bd99");
        roundedRect(220, 380, 75, 235, 4, "#d1bd99");
        line([[100, 410], [220, 410]], "#d1bd99", 35);
      }
      drawAlfie(state.now, { x: 600, y: 610, size: 195 }, state.celebrating);
    }

    function drawCity(state) {
      drawSky(state.isNight, 310);
      context.fillStyle = "#9fae80";
      context.fillRect(0, 310, WIDTH, 590);
      const buildings = [
        [40, 510, 180, 250, "#c57c61"], [245, 510, 145, 340, "#d0a065"],
        [410, 510, 210, 285, "#75938a"], [650, 510, 150, 395, "#b96d59"],
        [825, 510, 210, 315, "#d2b07c"], [1070, 510, 170, 370, "#668b91"],
        [1270, 510, 275, 270, "#bd806b"],
      ];
      buildings.forEach(([x, ground, width, height, color]) => drawBuilding(x, ground, width, height, color, state.isNight));
      context.fillStyle = "#6e6961";
      context.fillRect(0, 620, WIDTH, 280);
      context.fillStyle = "#d4c3a1";
      context.fillRect(0, 690, WIDTH, 95);
      if (state.has("city-park")) {
        roundedRect(60, 535, 360, 170, 18, "#5f8b5f");
        drawTree(130, 650, 0.42);
        drawTree(330, 660, 0.38);
      }
      if (state.has("city-train")) {
        roundedRect(740, 735, 370, 78, 16, "#e6b94f");
        [790, 880, 970].forEach((x) => roundedRect(x, 748, 55, 30, 3, "#4c7d86"));
        circle(800, 815, 22, "#313a37");
        circle(1040, 815, 22, "#313a37");
      }
      if (state.has("city-theatre")) {
        roundedRect(1170, 530, 330, 175, 5, "#e7d3ae");
        for (let x = 1205; x < 1480; x += 70) roundedRect(x, 550, 28, 145, 3, "#a68e70");
      }
      if (state.has("heroic-statue")) {
        roundedRect(515, 670, 170, 95, 5, "#c5b99f");
        roundedRect(555, 510, 90, 165, 8, "#b5aa92");
        circle(600, 468, 52, "#b5aa92");
        line([[570, 520], [515, 590], [630, 520], [700, 575]], "#b5aa92", 32);
      }
      if (state.has("palace-foundations")) roundedRect(1320, 820, 250, 45, 4, "#e0cda8");
      drawAlfie(state.now, { x: 470, y: 645, size: 145 }, state.celebrating);
    }

    function drawKingdom(state) {
      drawSky(state.isNight, 300);
      context.fillStyle = "#70915d";
      context.fillRect(0, 300, WIDTH, 600);
      context.fillStyle = "#d8c39d";
      context.beginPath();
      context.moveTo(650, 900);
      context.lineTo(780, 410);
      context.lineTo(920, 410);
      context.lineTo(1080, 900);
      context.closePath();
      context.fill();
      if (state.has("alfie-palace")) {
        roundedRect(120, 330, 510, 340, 5, "#e6d4b0");
        [135, 535].forEach((x) => {
          roundedRect(x, 240, 80, 430, 4, "#d9c49d");
          context.beginPath();
          context.moveTo(x - 15, 240);
          context.lineTo(x + 40, 155);
          context.lineTo(x + 95, 240);
          context.closePath();
          context.fillStyle = "#a95643";
          context.fill();
        });
        for (let x = 250; x < 540; x += 95) roundedRect(x, 390, 45, 80, 18, state.isNight ? "#f1c765" : "#78a2a7");
      }
      if (state.has("monumental-fountain")) {
        ellipse(850, 690, 190, 65, "#d5cfbf");
        ellipse(850, 680, 155, 45, "#62aebc");
        line([[850, 660], [850, 500]], "#87cad1", 18);
        circle(850, 490, 34, "#d5cfbf");
      }
      if (state.has("cathedral-facade")) {
        roundedRect(1090, 345, 400, 370, 5, "#c9b69a");
        roundedRect(1245, 515, 90, 200, 42, "#4b5149");
        if (state.has("cathedral-window")) {
          circle(1290, 440, 58, "#527f87", "#ead39d");
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) line([[1290, 440], [1290 + Math.cos(angle) * 54, 440 + Math.sin(angle) * 54]], "#ead39d", 4);
        }
        if (state.has("cathedral-towers")) {
          [1110, 1400].forEach((x) => {
            roundedRect(x, 185, 72, 250, 4, "#c9b69a");
            context.beginPath();
            context.moveTo(x - 12, 185);
            context.lineTo(x + 36, 90);
            context.lineTo(x + 84, 185);
            context.closePath();
            context.fillStyle = "#8f785e";
            context.fill();
          });
        }
      }
      if (state.has("launch-pad")) {
        ellipse(1500, 790, 90, 30, "#a9aaa3");
        line([[1500, 760], [1500, 560]], "#b9bab2", 18);
      }
      drawAlfie(state.now, { x: 760, y: 690, size: 135 }, state.celebrating);
    }

    function drawUniverse(state) {
      context.fillStyle = "#111a2d";
      context.fillRect(0, 0, WIDTH, HEIGHT);
      for (let index = 0; index < 90; index += 1) circle(15 + seeded(index, 32) * 1570, 15 + seeded(index, 33) * 865, 1 + seeded(index, 34) * 3, "#f4edd5");
      circle(250, 690, 250, "#738b78");
      context.fillStyle = "#5b7567";
      context.beginPath();
      context.arc(250, 690, 250, 3.4, 5.9);
      context.lineTo(250, 690);
      context.fill();
      circle(1290, 245, 130, "#c8c3b3");
      circle(1240, 210, 25, "#a9a597");
      circle(1340, 285, 37, "#a9a597");
      if (state.has("alfie-rocket")) {
        roundedRect(665, 260, 100, 300, 48, "#ece8dd");
        context.beginPath();
        context.moveTo(665, 310);
        context.lineTo(715, 205);
        context.lineTo(765, 310);
        context.closePath();
        context.fillStyle = "#e56f51";
        context.fill();
        circle(715, 365, 27, "#5aa1b1", "#d5cba8");
        context.beginPath();
        context.moveTo(682, 560);
        context.lineTo(715, 640);
        context.lineTo(748, 560);
        context.closePath();
        context.fillStyle = "#e6b94f";
        context.fill();
      }
      if (state.has("lunar-base")) {
        ellipse(1290, 490, 180, 70, "#d8d5c9");
        roundedRect(1150, 430, 280, 90, 40, "#d8d5c9");
        roundedRect(1235, 430, 110, 45, 12, "#5d8e9c");
      }
      if (state.has("space-station")) {
        roundedRect(850, 125, 250, 70, 18, "#c6c8c4");
        roundedRect(750, 95, 95, 130, 5, "#477a99");
        roundedRect(1105, 95, 95, 130, 5, "#477a99");
      }
      if (state.has("alfie-planet")) {
        circle(1030, 720, 92, "#b96f62");
        context.strokeStyle = "#e2c689";
        context.lineWidth = 18;
        context.beginPath();
        context.ellipse(1030, 720, 150, 43, -0.2, 0, Math.PI * 2);
        context.stroke();
      }
      if (state.has("alfie-constellation")) {
        const stars = [[360, 160], [430, 95], [515, 145], [540, 235], [455, 270], [380, 230]];
        line(stars, "rgb(241 232 191 / 50%)", 3);
        stars.forEach(([x, y]) => circle(x, y, 7, "#f1e8bf"));
      }
      drawBall(1190, 625, 24, "#e56f51");
      drawAlfie(state.now, { x: 1120, y: 465, size: 190 }, state.celebrating);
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
