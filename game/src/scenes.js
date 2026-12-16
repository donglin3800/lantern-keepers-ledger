// scenes.js — the four hand-drawn pictures of The Lantern Keeper's Ledger.
// Every painter takes `alt`: false paints the original, true paints the twin
// with that scene's differences flipped. The diffs list names each flip and
// where it sits, so the game can mark finds and offer hints.

import {
  rect, circle, ellipse, line, path, strokePath, poly, text, group,
  sparkle, lantern, bottle, book, plant, clockFace, gear, cat, dog,
  steam, bunting, windowPane,
} from "./paint.js";

// ---------------------------------------------------------------- market lane
function paintMarketLane(alt) {
  const parts = [];
  parts.push(rect(0, 0, 640, 480, "#241f4e"));
  parts.push(rect(0, 0, 640, 150, "#2b2660"));
  // rooftops silhouette
  parts.push(path("M0 210 L70 160 L150 205 L230 150 L320 200 L410 155 L500 205 L580 160 L640 195 L640 480 L0 480 Z", "#332c66"));
  // lit windows in the rooftops behind the stalls
  [[36, 196], [118, 188], [206, 178], [292, 190], [356, 182], [442, 188], [528, 196], [602, 184]].forEach(([x, y], i) => {
    parts.push(rect(x, y, 13, 17, i % 3 ? "#ffd98a" : "#574a8a", 2));
  });
  // moon: full in the original, crescent in the twin
  parts.push(circle(556, 66, 34, "#f6e7bd", 'opacity="0.25"'));
  parts.push(circle(556, 66, 27, "#f9edc9"));
  parts.push(circle(546, 58, 5, "#e8d5a4"), circle(566, 78, 4, "#e8d5a4"));
  if (alt) parts.push(circle(572, 56, 24, "#2b2660"));
  // stars; the bright one at top-left vanishes in the twin
  if (!alt) parts.push(sparkle(84, 58, 13, "#ffe9a8"));
  parts.push(sparkle(180, 42, 8, "#cfd4ff", 0.9), sparkle(330, 56, 9, "#ffe9a8", 0.9));
  parts.push(sparkle(448, 38, 7, "#cfd4ff", 0.8), sparkle(262, 96, 6, "#ffffff", 0.7));
  parts.push(circle(120, 110, 2.5, "#ffffff"), circle(398, 92, 2.5, "#ffffff"), circle(610, 130, 2.5, "#ffffff"));
  // lantern string across the lane; the middle lantern changes colour
  parts.push(strokePath("M16 92 Q 320 168 624 84", "#171233", 3));
  const lanternXs = [92, 196, 300, 404, 508];
  const lanternTops = [104, 122, 128, 120, 100];
  const lanternColours = ["#e8b64c", "#d94f3d", alt ? "#2fa8a0" : "#d94f3d", "#e8843c", "#c94f7c"];
  lanternXs.forEach((x, i) => parts.push(lantern(x, lanternTops[i], lanternColours[i])));
  parts.push(bunting(36, 196, 300, 186, ["#d94f3d", "#e8b64c", "#2fa8a0", "#c94f7c"]));
  // ground and cobbles
  parts.push(rect(0, 392, 640, 88, "#3d2c4e"));
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 9; i++) {
      const x = 36 + i * 72 + (row % 2) * 34;
      const y = 410 + row * 26;
      parts.push(ellipse(x, y, 30, 9, row % 2 ? "#46355a" : "#4e3d66"));
    }
  }
  parts.push(ellipse(320, 402, 300, 16, "#57406e", 'opacity="0.55"'));
  // left stall: striped awning, one stripe recolours in the twin
  parts.push(rect(52, 216, 12, 190, "#6b4423"), rect(262, 216, 12, 190, "#6b4423"));
  for (let i = 0; i < 7; i++) {
    const stripe = i === 3 && alt ? "#2fa8a0" : i % 2 ? "#f3e3c2" : "#c94f4f";
    parts.push(poly(`${44 + i * 34},214 ${78 + i * 34},214 ${70 + i * 34},168 ${52 + i * 34},168`, stripe));
  }
  parts.push(rect(40, 210, 246, 10, "#8a5a2b", 4));
  // hanging sign: TEA becomes TEAS
  parts.push(line(128, 220, 128, 238, "#2b2135", 3), line(198, 220, 198, 238, "#2b2135", 3));
  parts.push(rect(104, 238, 118, 46, "#7a4a21", 6), rect(110, 244, 106, 34, "#96602c", 4));
  parts.push(text(163, 269, alt ? "TEAS" : "TEA", 26, "#ffe9a8"));
  // vendor behind the counter
  parts.push(circle(228, 292, 20, "#e8b48c"));
  parts.push(path("M196 292 a32 20 0 0 1 64 0 Z", "#2fa8a0"));
  parts.push(rect(192, 288, 72, 7, "#23857e", 3));
  parts.push(path("M202 356 L206 318 Q228 306 250 318 L254 356 Z", "#7c4a8a"));
  parts.push(circle(221, 292, 2.6, "#2b2135"), circle(236, 292, 2.6, "#2b2135"));
  parts.push(strokePath("M221 302 q7 5 14 0", "#2b2135", 2.5));
  // left counter with jars and oranges
  parts.push(rect(46, 356, 234, 16, "#96602c", 3), rect(56, 372, 214, 44, "#6b4423"));
  parts.push(bottle(84, 356, 44, "#9fd8d2", "#2fa8a0"), bottle(112, 356, 54, "#f6d9a0", "#e8843c"));
  parts.push(bottle(140, 356, 40, "#f2b8c6", "#c94f7c"));
  for (let i = 0; i < 5; i++) parts.push(circle(176 + (i % 3) * 22, 346 - Math.floor(i / 3) * 18, 11, "#f08c2e"));
  parts.push(poly("164,356 232,356 224,332 172,332", "#8a5a2b"));
  // right stall
  parts.push(rect(386, 226, 12, 180, "#5d3d20"), rect(592, 226, 12, 180, "#5d3d20"));
  for (let i = 0; i < 7; i++) {
    parts.push(poly(`${378 + i * 34},224 ${412 + i * 34},224 ${404 + i * 34},180 ${386 + i * 34},180`, i % 2 ? "#f3e3c2" : "#2f7f86"));
  }
  parts.push(rect(374, 220, 246, 10, "#7a4a21", 4));
  parts.push(text(497, 262, "SOUP", 24, "#ffe9a8"));
  parts.push(rect(440, 238, 114, 38, "rgba(60,32,16,0.55)", 6));
  parts.push(text(497, 264, "SOUP", 24, "#ffe9a8"));
  // shelf of preserve jars; an extra jar appears in the twin
  parts.push(rect(398, 322, 196, 9, "#8a5a2b", 3));
  const jarAt = (x, fill) => [
    rect(x - 13, 286, 26, 36, "#e9e2d0", 5), rect(x - 13, 296, 26, 26, fill, 5),
    rect(x - 14, 280, 28, 8, "#b03a2e", 3),
  ].join("");
  parts.push(jarAt(424, "#d94f3d"), jarAt(488, "#e8b64c"), jarAt(552, "#7fae4c"));
  if (alt) parts.push(jarAt(456, "#c94f7c"));
  // soup pot; its steam thins from three wisps to one
  parts.push(rect(392, 372, 208, 44, "#5d3d20"), rect(382, 356, 228, 16, "#7a4a21", 3));
  parts.push(ellipse(520, 356, 46, 12, "#3c3f4a"));
  parts.push(path("M476 356 a44 34 0 0 0 88 0 Z", "#565b6b"));
  parts.push(ellipse(520, 354, 40, 9, "#e8843c"));
  parts.push(circle(506, 352, 6, "#f6c453"), circle(532, 356, 5, "#7fae4c"));
  parts.push(steam(520, 338, alt ? 1 : 3));
  parts.push(bottle(424, 356, 42, "#cfe3f2", "#4a7fb5"));
  // crates and the market cat, whose bell goes missing in the twin
  parts.push(rect(66, 416, 104, 52, "#8a5a2b", 4));
  parts.push(line(66, 434, 170, 434, "#6b4423", 4), line(66, 452, 170, 452, "#6b4423", 4));
  parts.push(rect(292, 428, 84, 42, "#7a4a21", 4));
  parts.push(line(292, 448, 376, 448, "#5d3d20", 4));
  for (let i = 0; i < 4; i++) parts.push(circle(312 + i * 20, 424, 10, "#a8c256"));
  parts.push(cat(118, 418, "#3a3348", true, !alt));
  parts.push(ellipse(118, 470, 90, 8, "#2e2140", 'opacity="0.6"'));
  return parts.join("");
}

// ----------------------------------------------------------- clock workshop
function paintWorkshop(alt) {
  const parts = [];
  parts.push(rect(0, 0, 640, 480, "#4a3428"));
  for (let i = 0; i < 8; i++) parts.push(rect(i * 82, 0, 3, 392, "rgba(0,0,0,0.18)"));
  parts.push(rect(0, 392, 640, 88, "#5d4030"));
  for (let i = 0; i < 6; i++) parts.push(line(0, 404 + i * 15, 640, 404 + i * 15, "rgba(0,0,0,0.22)", 2.5));
  parts.push(ellipse(320, 96, 330, 130, "#6b4a33", 'opacity="0.5"'));
  // window with night sky; the curtain is drawn in the twin
  parts.push(windowPane(52, 56, 128, 168, "#23204d", "#7a5a38"));
  parts.push(sparkle(86, 96, 8, "#ffe9a8"), sparkle(146, 140, 6, "#cfd4ff"));
  parts.push(circle(152, 84, 14, "#f9edc9"));
  parts.push(path("M52 224 L92 178 L128 210 L156 186 L180 224 Z", "#332c66"));
  parts.push(rect(44, 48, 144, 10, "#8a5a2b", 4));
  if (alt) {
    parts.push(path("M52 56 L116 56 Q104 140 118 224 L52 224 Z", "#a03d4e"));
    parts.push(path("M180 56 L140 56 Q150 140 138 224 L180 224 Z", "#a03d4e"));
    parts.push(line(116, 120, 140, 120, "#e8b64c", 4));
  } else {
    parts.push(path("M52 56 L78 56 Q70 140 80 224 L52 224 Z", "#a03d4e"));
    parts.push(path("M180 56 L154 56 Q162 140 152 224 L180 224 Z", "#a03d4e"));
  }
  // the great clock; its hands tell a different time in the twin
  parts.push(clockFace(322, 140, 76, "#8a5a2b", "#f6ead2", alt ? 305 : 55, alt ? 130 : 340));
  parts.push(text(322, 248, "EST. 1897", 15, "#d9b98a"));
  // pendulum below the clock; round bob becomes a diamond
  parts.push(line(322, 224, 322, 292, "#c9a45c", 5));
  if (alt) parts.push(poly("322,286 344,308 322,330 300,308", "#e8b64c"));
  else parts.push(circle(322, 308, 19, "#e8b64c"), circle(322, 308, 10, "#c99634"));
  // gears on the right wall; the brass one turns copper
  parts.push(gear(492, 104, 46, 10, alt ? "#b56a45" : "#c9a45c", alt ? 18 : 0));
  parts.push(gear(562, 168, 34, 9, "#8f9aa8", 12));
  parts.push(gear(478, 188, 26, 8, "#7a5a38", 24));
  // shelf of oils; one bottle's liquid changes colour
  parts.push(rect(440, 252, 168, 10, "#7a4a21", 3));
  parts.push(bottle(466, 252, 48, "#cfe3f2", "#4a7fb5"));
  parts.push(bottle(500, 252, 60, "#f6d9a0", alt ? "#7fae4c" : "#e8843c"));
  parts.push(bottle(534, 252, 44, "#f2b8c6", "#c94f7c"));
  parts.push(bottle(568, 252, 54, "#d8ecd2", "#4c8a5a"));
  // pegboard of tools; the hammer is gone in the twin
  parts.push(rect(52, 262, 150, 108, "#6b4a33", 6));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) parts.push(circle(70 + c * 24, 280 + r * 24, 2.4, "rgba(0,0,0,0.35)"));
  if (!alt) {
    parts.push(rect(82, 292, 9, 56, "#b07a3f", 3));
    parts.push(rect(64, 278, 46, 18, "#8f9aa8", 4));
  }
  parts.push(line(140, 284, 140, 330, "#c9ccd4", 6), rect(132, 330, 16, 26, "#b03a2e", 4));
  parts.push(circle(178, 296, 13, "none", 'stroke="#c9a45c" stroke-width="6" fill="none"'));
  parts.push(line(178, 309, 178, 348, "#c9a45c", 6));
  parts.push(strokePath("M96 356 q14 -18 30 -4", "#8f9aa8", 6));
  // workbench with blueprint; a star appears on the drawing in the twin
  parts.push(rect(216, 362, 300, 16, "#8a5a2b", 3));
  parts.push(rect(232, 378, 16, 62, "#6b4423"), rect(484, 378, 16, 62, "#6b4423"));
  parts.push(rect(252, 318, 150, 46, "#2e4a6b", 3));
  parts.push(circle(292, 341, 17, "none", 'stroke="#cfe3f2" stroke-width="2.5" fill="none"'));
  parts.push(line(292, 324, 292, 358, "#cfe3f2", 2), line(275, 341, 309, 341, "#cfe3f2", 2));
  parts.push(strokePath("M330 352 L352 330 L374 352 L396 330", "#cfe3f2", 2.5));
  if (alt) parts.push(sparkle(382, 332, 11, "#ffe9a8"));
  parts.push(gear(452, 342, 20, 8, "#c9a45c", 8));
  parts.push(rect(424, 352, 56, 10, "#5d3d20", 3));
  // desk lamp; its shade turns from green to plum
  parts.push(line(560, 362, 536, 296, "#3c3f4a", 7), line(536, 296, 506, 282, "#3c3f4a", 7));
  parts.push(poly("486,266 516,266 530,302 472,302", alt ? "#7c4a8a" : "#2f7f5e"));
  parts.push(circle(501, 304, 26, "#ffd98a", 'opacity="0.35"'));
  parts.push(ellipse(560, 366, 30, 8, "#3c3f4a"));
  // stool and rug; the rug's centre diamond flips colour
  parts.push(ellipse(150, 402, 44, 12, "#8a5a2b"));
  parts.push(line(128, 406, 118, 446, "#6b4423", 7), line(172, 406, 182, 446, "#6b4423", 7));
  parts.push(ellipse(348, 452, 190, 26, "#7c3a44"));
  parts.push(ellipse(348, 452, 158, 19, "#96606a"));
  parts.push(poly(`348,434 386,452 348,470 310,452`, alt ? "#2fa8a0" : "#e8b64c"));
  parts.push(poly("252,444 272,452 252,460 232,452", "#e8d5a4"));
  parts.push(poly("444,444 464,452 444,460 424,452", "#e8d5a4"));
  // owl figurine keeping watch from the shelf end
  parts.push(ellipse(600, 228, 17, 24, "#8a6a45"));
  parts.push(circle(594, 218, 6, "#f6ead2"), circle(607, 218, 6, "#f6ead2"));
  parts.push(circle(594, 218, 2.6, "#2b2135"), circle(607, 218, 2.6, "#2b2135"));
  parts.push(poly("596,226 605,226 600,233", "#e8843c"));
  return parts.join("");
}

// ------------------------------------------------------------- rooftop garden
function paintRooftop(alt) {
  const parts = [];
  parts.push(rect(0, 0, 640, 480, "#f2a65e"));
  parts.push(rect(0, 0, 640, 120, "#7c5a8a"));
  parts.push(rect(0, 96, 640, 90, "#c96f5e"));
  parts.push(rect(0, 168, 640, 80, "#e88a52"));
  // the sun sits lower and redder in the twin
  const sunY = alt ? 196 : 158;
  parts.push(circle(118, sunY, 52, "#ffd98a", 'opacity="0.35"'));
  parts.push(circle(118, sunY, 36, alt ? "#e85d3c" : "#f6c453"));
  // clouds
  const cloud = (x, y, s, fill) => [
    ellipse(x, y, 46 * s, 17 * s, fill), ellipse(x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill),
    ellipse(x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill),
  ].join("");
  parts.push(cloud(300, 74, 1, "#8a6a9a"), cloud(520, 52, 0.8, "#75588a"), cloud(196, 128, 0.7, "#d98a6e"));
  parts.push(sparkle(430, 44, 7, "#ffe9a8", 0.9), sparkle(588, 104, 6, "#ffffff", 0.8));
  // skyline; one lit window goes dark in the twin
  const buildings = [
    [0, 238, 78, 130], [84, 208, 64, 160], [154, 252, 84, 116], [244, 222, 58, 146],
    [308, 258, 76, 110], [390, 214, 62, 154], [458, 246, 80, 122], [544, 226, 96, 142],
  ];
  buildings.forEach(([x, y, w, h], bi) => {
    parts.push(rect(x, y, w, h, bi % 2 ? "#4a3a5e" : "#55436b"));
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const wx = x + 12 + c * (w - 24) / 2;
        const wy = y + 18 + r * 30;
        const special = bi === 5 && r === 1 && c === 1;
        const lit = special ? !alt : (bi * 7 + r * 3 + c) % 3 !== 0;
        parts.push(rect(wx - 6, wy - 8, 12, 16, lit ? "#ffd98a" : "#3a2c4a", 2));
      }
    }
  });
  // water tower on the right roof; its smoke curl is missing in the twin
  parts.push(rect(556, 150, 10, 78, "#3a2c4a"), rect(600, 150, 10, 78, "#3a2c4a"));
  parts.push(path("M540 108 L626 108 L614 158 L552 158 Z", "#6b4a5e"));
  parts.push(poly("534,110 583,74 632,110", "#4a3a5e"));
  if (!alt) parts.push(steam(500, 214, 2, "rgba(240,230,240,0.85)"));
  parts.push(rect(484, 222, 34, 26, "#55436b"));
  // parapet and roof floor
  parts.push(rect(0, 356, 640, 26, "#8a6a72"));
  parts.push(rect(0, 350, 640, 10, "#a37f88", 3));
  parts.push(rect(0, 382, 640, 98, "#6e5560"));
  for (let i = 0; i < 7; i++) parts.push(line(i * 96, 382, i * 96 - 26, 480, "rgba(0,0,0,0.16)", 3));
  // string lights; one bulb is out in the twin
  parts.push(strokePath("M24 268 Q 320 338 616 258", "#33241a", 3));
  const bulbXs = [84, 156, 228, 300, 372, 444, 516];
  const bulbYs = [292, 306, 314, 316, 312, 300, 282];
  bulbXs.forEach((x, i) => {
    const out = alt && i === 4;
    parts.push(line(x, bulbYs[i] - 12, x, bulbYs[i], "#33241a", 2.5));
    if (!out) parts.push(circle(x, bulbYs[i] + 8, 17, "#ffd98a", 'opacity="0.30"'));
    parts.push(circle(x, bulbYs[i] + 8, 8, out ? "#5a4a52" : "#ffe9a8"));
  });
  // laundry line; the shirt changes colour
  parts.push(line(392, 120, 616, 104, "#4a3a5e", 2.5));
  parts.push(path("M428 118 L452 116 L458 132 L448 136 L448 166 L424 168 L424 138 L414 134 Z", alt ? "#2fa8a0" : "#f3e3c2"));
  parts.push(rect(478, 112, 44, 52, "#c94f7c", 3));
  parts.push(line(478, 130, 522, 130, "#a03d63", 4), line(478, 148, 522, 148, "#a03d63", 4));
  parts.push(rect(540, 108, 36, 40, "#7fae4c", 3));
  // birdhouse on a pole; its round door becomes a heart-ish arch in the twin
  parts.push(rect(66, 356, 9, 92, "#6b4423"));
  parts.push(rect(38, 282, 66, 76, "#b56a45", 5));
  parts.push(poly("30,286 71,246 112,286", "#7a4a21"));
  if (alt) parts.push(path("M71 332 q-16 -18 -6 -30 q6 -7 6 2 q0 -9 6 -2 q10 12 -6 30 Z", "#33241a"));
  else parts.push(circle(71, 314, 13, "#33241a"));
  parts.push(line(52, 344, 90, 344, "#6b4423", 6));
  parts.push(ellipse(71, 338, 12, 9, "#4a7fb5"));
  parts.push(circle(80, 330, 7, "#4a7fb5"), poly("86,330 96,333 86,336", "#e8843c"));
  // tomato planters; one tomato is picked in the twin
  const planter = (x, tomatoes) => {
    let s = rect(x, 414, 150, 44, "#8a5a3b", 5) + rect(x - 4, 406, 158, 14, "#a36a45", 4);
    s += strokePath(`M ${x + 20} 408 Q ${x + 40} 348 ${x + 74} 340 Q ${x + 112} 348 ${x + 132} 408`, "#4c7a3c", 6);
    s += strokePath(`M ${x + 74} 342 Q ${x + 74} 380 ${x + 70} 408`, "#4c7a3c", 5);
    const leafAt = [[34, 372], [58, 352], [96, 352], [120, 374], [74, 366], [46, 392], [106, 392]];
    leafAt.forEach(([lx, ly], i) => {
      s += ellipse(x + lx, ly, 17, 9, i % 2 ? "#5d9247" : "#4c7a3c", `transform="rotate(${i % 2 ? 28 : -28} ${x + lx} ${ly})"`);
    });
    tomatoes.forEach(([tx, ty]) => {
      s += circle(x + tx, ty, 12, "#d94f3d") + circle(x + tx - 4, ty - 4, 3.5, "#f2a49a");
      s += poly(`${x + tx - 7},${ty - 11} ${x + tx + 7},${ty - 11} ${x + tx},${ty - 4}`, "#4c7a3c");
    });
    return s;
  };
  const fullTomatoes = [[40, 388], [76, 374], [112, 390], [58, 402], [96, 404]];
  parts.push(planter(150, alt ? fullTomatoes.filter((_, i) => i !== 1) : fullTomatoes));
  parts.push(planter(330, [[42, 390], [80, 376], [114, 392]]));
  // flower pots; a sunflower blooms in the twin
  parts.push(plant(540, 458, 1.05, "#b56a45", "#4c7a3c", "#5d9247"));
  if (alt) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      parts.push(ellipse(540 + Math.cos(a) * 17, 368 + Math.sin(a) * 17, 10, 6, "#f6c453",
        `transform="rotate(${(a * 180) / Math.PI} ${540 + Math.cos(a) * 17} ${368 + Math.sin(a) * 17})"`));
    }
    parts.push(circle(540, 368, 13, "#7a4a21"));
  }
  parts.push(plant(606, 466, 0.8, "#7c4a8a", "#4c7a3c", "#6aa854"));
  // watering can; it turns from sage to rust
  const can = alt ? "#b56a45" : "#7fae8a";
  parts.push(path("M96 452 L104 418 L152 418 L160 452 Z", can));
  parts.push(strokePath("M104 428 L72 404", can, 11));
  parts.push(ellipse(68, 400, 13, 8, can, 'transform="rotate(-32 68 400)"'));
  parts.push(strokePath("M152 424 q26 4 20 26", can, 8));
  parts.push(ellipse(128, 418, 24, 6, "rgba(0,0,0,0.25)"));
  // a bee loops over the tomatoes; gone in the twin
  if (!alt) {
    parts.push(strokePath("M258 322 q26 -22 48 -6 q18 13 40 2", "rgba(255,255,255,0.65)", 2.5));
    parts.push(ellipse(352, 316, 13, 10, "#f6c453"));
    parts.push(line(348, 307, 348, 325, "#33241a", 5), line(357, 308, 357, 324, "#33241a", 5));
    parts.push(ellipse(348, 302, 10, 6, "rgba(255,255,255,0.8)", 'transform="rotate(-24 348 302)"'));
    parts.push(circle(364, 314, 3, "#33241a"));
  }
  return parts.join("");
}

// -------------------------------------------------------------- reading nook
function paintReadingNook(alt) {
  const parts = [];
  parts.push(rect(0, 0, 640, 480, "#2e4a42"));
  parts.push(rect(0, 0, 640, 384, "#35554b"));
  parts.push(rect(0, 384, 640, 96, "#5d4030"));
  for (let i = 0; i < 6; i++) parts.push(line(0, 398 + i * 15, 640, 398 + i * 15, "rgba(0,0,0,0.22)", 2.5));
  parts.push(ellipse(330, 452, 240, 27, "#7c3a44"));
  parts.push(ellipse(330, 452, 206, 20, "#96606a"));
  if (alt) parts.push(ellipse(330, 452, 150, 13, "#2fa8a0"));
  else parts.push(ellipse(330, 452, 150, 13, "#e8d5a4"));
  // bookshelf; one spine changes colour in the twin
  parts.push(rect(30, 48, 172, 356, "#5d3d20", 6));
  const spineColours = ["#b03a2e", "#2f7f86", "#e8b64c", "#7c4a8a", "#4c8a5a", "#c96f5e", "#4a7fb5"];
  [128, 216, 304, 392].forEach((shelfY, row) => {
    parts.push(rect(40, shelfY, 152, 10, "#7a4a21", 3));
    let x = 48;
    for (let i = 0; x < 168; i++) {
      const w = 13 + ((row * 5 + i * 7) % 8);
      const h = 56 + ((row * 11 + i * 13) % 22);
      const special = row === 1 && i === 4;
      const colour = special && alt ? "#f2f0e4" : spineColours[(row * 3 + i) % spineColours.length];
      parts.push(book(x, shelfY, w, h, colour, i === 6 ? 9 : 0));
      x += w + 3;
    }
  });
  parts.push(plant(116, 48, 0.62, "#b56a45", "#4c8a5a", "#5da86e"));
  // framed picture; the moon becomes a sun in the twin
  parts.push(rect(238, 58, 118, 96, "#8a5a2b", 4), rect(248, 68, 98, 76, "#23204d"));
  if (alt) {
    parts.push(circle(297, 104, 19, "#f6c453"));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      parts.push(line(297 + Math.cos(a) * 25, 104 + Math.sin(a) * 25, 297 + Math.cos(a) * 33, 104 + Math.sin(a) * 33, "#f6c453", 4));
    }
  } else {
    parts.push(circle(297, 102, 20, "#f9edc9"), circle(308, 94, 17, "#23204d"));
    parts.push(sparkle(268, 86, 7, "#ffe9a8"), sparkle(326, 126, 6, "#cfd4ff"));
  }
  parts.push(path("M248 144 L282 116 L308 136 L330 120 L346 144 Z", "#35554b"));
  // rainy window; the rain stops in the twin
  parts.push(windowPane(468, 52, 132, 158, "#3a4a66", "#7a5a38"));
  parts.push(circle(560, 88, 17, "#dfe6ee", 'opacity="0.8"'));
  if (!alt) {
    for (let i = 0; i < 14; i++) {
      const x = 482 + ((i * 37) % 104);
      const y = 66 + ((i * 53) % 126);
      parts.push(line(x, y, x - 5, y + 15, "#a8c4de", 2.5));
    }
  }
  parts.push(path("M468 210 L512 168 L548 196 L578 176 L600 210 Z", "#2c3a52"));
  // fireplace; the flame shrinks in the twin
  parts.push(rect(452, 262, 156, 142, "#8a5a52", 6));
  parts.push(rect(442, 250, 176, 16, "#6b4423", 4));
  parts.push(path("M486 404 L486 318 Q530 282 574 318 L574 404 Z", "#33241a"));
  parts.push(ellipse(530, 392, 40, 12, "#5d3d20"));
  parts.push(rect(496, 380, 68, 13, "#6b4423", 6));
  const flameH = alt ? 34 : 62;
  parts.push(path(`M530 ${392 - flameH} Q ${552} ${392 - flameH * 0.45} 546 392 Q 530 402 514 392 Q 508 ${392 - flameH * 0.45} 530 ${392 - flameH} Z`, "#e8843c"));
  parts.push(path(`M530 ${392 - flameH * 0.62} Q 542 ${392 - flameH * 0.3} 538 392 Q 530 398 522 392 Q 518 ${392 - flameH * 0.3} 530 ${392 - flameH * 0.62} Z`, "#f6c453"));
  parts.push(circle(530, 344, 62, "#ffb35e", 'opacity="0.16"'));
  // mantel clock and candlesticks
  parts.push(clockFace(530, 224, 24, "#8a5a2b", "#f6ead2", 40, 300));
  parts.push(rect(470, 224, 7, 28, "#e8d5a4"), circle(473, 218, 10, "#ffd98a", 'opacity="0.4"'));
  parts.push(ellipse(473, 214, 4, 8, "#f6c453"));
  parts.push(rect(584, 224, 7, 28, "#e8d5a4"), circle(587, 218, 10, "#ffd98a", 'opacity="0.4"'));
  parts.push(ellipse(587, 214, 4, 8, "#f6c453"));
  // floor lamp; dots appear on its shade in the twin
  parts.push(line(228, 404, 228, 252, "#3c3f4a", 7));
  parts.push(ellipse(228, 408, 30, 8, "#3c3f4a"));
  parts.push(poly("196,196 260,196 248,252 208,252", "#e8b64c"));
  if (alt) {
    parts.push(circle(218, 216, 5, "#b03a2e"), circle(240, 228, 5, "#b03a2e"), circle(222, 240, 5, "#b03a2e"));
  }
  parts.push(circle(228, 258, 34, "#ffd98a", 'opacity="0.28"'));
  // armchair; a cushion button appears in the twin
  parts.push(rect(258, 252, 138, 122, "#8a4a5e", 26));
  parts.push(rect(276, 270, 102, 92, "#9c5a6e", 20));
  parts.push(rect(246, 316, 40, 96, "#7c3f52", 18), rect(368, 316, 40, 96, "#7c3f52", 18));
  parts.push(rect(282, 352, 92, 42, "#bb8598", 14));
  if (alt) parts.push(circle(328, 316, 7, "#e8b64c"), circle(328, 316, 3, "#8a5a12"));
  parts.push(rect(282, 404, 14, 26, "#5d3d20"), rect(360, 404, 14, 26, "#5d3d20"));
  // open book on the seat; its ribbon bookmark changes colour
  parts.push(path("M286 358 Q307 346 328 358 L328 384 Q307 372 286 384 Z", "#f6ead2"));
  parts.push(path("M370 358 Q349 346 328 358 L328 384 Q349 372 370 384 Z", "#efe0c4"));
  parts.push(line(328, 358, 328, 384, "#c9b48a", 2.5));
  parts.push(strokePath("M296 364 q12 -6 24 -1 M336 363 q12 -5 24 1", "#c9b48a", 2));
  parts.push(path(`M341 366 L350 366 L348 396 L344 389 L340 396 Z`, alt ? "#2fa8a0" : "#b03a2e"));
  // side table with teapot; the steam vanishes in the twin
  parts.push(ellipse(440, 366, 42, 10, "#7a4a21"));
  parts.push(line(440, 372, 440, 428, "#5d3d20", 8), ellipse(440, 432, 26, 7, "#5d3d20"));
  parts.push(ellipse(436, 344, 27, 20, "#2f7f86"));
  parts.push(path("M412 340 q-18 -4 -20 10 q10 6 20 2 Z", "#2f7f86"));
  parts.push(strokePath("M460 334 q20 8 4 24", "#2f7f86", 7));
  parts.push(circle(436, 322, 7, "#23857e"));
  if (!alt) parts.push(steam(436, 312, 2));
  parts.push(ellipse(474, 360, 13, 7, "#f6ead2"), rect(466, 350, 16, 11, "#c94f7c", 3));
  // sleeping dog; one ear pricks up in the twin
  parts.push(dog(322, 458, "#c9a06a", "#8a6a45", alt));
  // tall plant by the fireplace; a flower opens in the twin
  parts.push(plant(612, 462, 1.15, "#4a6b8a", "#3f7a52", "#57a06e"));
  if (alt) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      parts.push(circle(612 + Math.cos(a) * 12, 352 + Math.sin(a) * 12, 8, "#c94f7c"));
    }
    parts.push(circle(612, 352, 8, "#f6c453"));
  }
  return parts.join("");
}

export const SCENES = [
  {
    id: "market-lane",
    title: "Night Market Lane",
    subtitle: "Lanterns, soup steam and one very smug cat",
    seconds: 210,
    paint: paintMarketLane,
    diffs: [
      { x: 556, y: 66, r: 36, label: "The moon is only a crescent" },
      { x: 84, y: 58, r: 30, label: "A bright star has gone out" },
      { x: 300, y: 162, r: 36, label: "The middle lantern turned teal" },
      { x: 163, y: 261, r: 44, label: "The tea sign gained an S" },
      { x: 163, y: 192, r: 34, label: "One awning stripe changed colour" },
      { x: 456, y: 300, r: 32, label: "An extra preserve jar appeared" },
      { x: 520, y: 306, r: 40, label: "The soup steam thinned out" },
      { x: 152, y: 352, r: 34, label: "The cat lost its bell" },
    ],
  },
  {
    id: "workshop",
    title: "The Clockmaker's Workshop",
    subtitle: "Gears, oils and a clock that lies",
    seconds: 225,
    paint: paintWorkshop,
    diffs: [
      { x: 116, y: 140, r: 46, label: "The curtains are drawn" },
      { x: 322, y: 140, r: 52, label: "The clock tells a different time" },
      { x: 322, y: 308, r: 34, label: "The pendulum bob is a diamond" },
      { x: 492, y: 104, r: 44, label: "The brass gear turned copper" },
      { x: 500, y: 214, r: 34, label: "One oil changed colour" },
      { x: 87, y: 312, r: 40, label: "The hammer is missing" },
      { x: 382, y: 332, r: 32, label: "A star was drawn on the blueprint" },
      { x: 501, y: 284, r: 38, label: "The lamp shade turned plum" },
      { x: 348, y: 452, r: 42, label: "The rug diamond changed colour" },
    ],
  },
  {
    id: "rooftop",
    title: "Rooftop Garden at Dusk",
    subtitle: "Tomatoes, laundry and last light",
    seconds: 240,
    paint: paintRooftop,
    diffs: [
      { x: 118, y: 176, r: 46, label: "The sun sank and reddened" },
      { x: 436, y: 140, r: 40, label: "The shirt changed colour" },
      { x: 421, y: 262, r: 34, label: "A skyline window went dark" },
      { x: 500, y: 196, r: 36, label: "The chimney smoke vanished" },
      { x: 71, y: 314, r: 38, label: "The birdhouse door changed shape" },
      { x: 372, y: 320, r: 34, label: "One string bulb is out" },
      { x: 352, y: 314, r: 36, label: "The bee has flown away" },
      { x: 226, y: 374, r: 36, label: "A tomato was picked" },
      { x: 128, y: 430, r: 44, label: "The watering can turned rusty" },
      { x: 540, y: 368, r: 40, label: "A sunflower bloomed" },
    ],
  },
  {
    id: "reading-nook",
    title: "The Reading Nook",
    subtitle: "Rain outside, fire inside, dog asleep",
    seconds: 255,
    paint: paintReadingNook,
    diffs: [
      { x: 297, y: 104, r: 44, label: "The picture's moon became a sun" },
      { x: 534, y: 130, r: 52, label: "The rain has stopped" },
      { x: 133, y: 178, r: 36, label: "One book spine turned white" },
      { x: 228, y: 224, r: 42, label: "Dots appeared on the lamp shade" },
      { x: 328, y: 316, r: 34, label: "A cushion button appeared" },
      { x: 530, y: 356, r: 46, label: "The fire burned lower" },
      { x: 436, y: 300, r: 38, label: "The teapot steam vanished" },
      { x: 343, y: 384, r: 32, label: "The bookmark ribbon changed colour" },
      { x: 330, y: 452, r: 48, label: "The rug's middle band changed" },
      { x: 288, y: 402, r: 38, label: "The dog pricked up an ear" },
      { x: 612, y: 352, r: 40, label: "A flower opened on the tall plant" },
    ],
  },
];
