// paint.js — tiny SVG brush kit shared by every scene painter.
// Each helper returns an SVG fragment string; scene painters compose them
// into a 640x480 picture. No assets, no fonts, no network: pure shapes.

export const W = 640;
export const H = 480;

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

export function rect(x, y, w, h, fill, rx = 0, extra = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
}

export function circle(cx, cy, r, fill, extra = "") {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
}

export function ellipse(cx, cy, rx, ry, fill, extra = "") {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
}

export function line(x1, y1, x2, y2, stroke, width = 3, extra = "") {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
}

export function path(d, fill, extra = "") {
  return `<path d="${d}" fill="${fill}" ${extra}/>`;
}

export function strokePath(d, stroke, width = 3, extra = "") {
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
}

export function poly(points, fill, extra = "") {
  return `<polygon points="${points}" fill="${fill}" ${extra}/>`;
}

export function text(x, y, s, size, fill, anchor = "middle", weight = 700, family = "Georgia, 'Times New Roman', serif") {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" font-family="${family}" letter-spacing="2">${esc(s)}</text>`;
}

export function group(inner, extra = "") {
  return `<g ${extra}>${inner}</g>`;
}

// A four-point sparkle star centred on (cx, cy).
export function sparkle(cx, cy, r, fill, opacity = 1) {
  const k = r * 0.28;
  return path(
    `M ${cx} ${cy - r} L ${cx + k} ${cy - k} L ${cx + r} ${cy} L ${cx + k} ${cy + k} ` +
      `L ${cx} ${cy + r} L ${cx - k} ${cy + k} L ${cx - r} ${cy} L ${cx - k} ${cy - k} Z`,
    fill,
    `opacity="${opacity}"`,
  );
}

// A paper lantern hanging from a string at (cx, top).
export function lantern(cx, top, body, glow = "#ffd98a") {
  const cy = top + 34;
  return [
    line(cx, top, cx, top + 10, "#2b2135", 2.5),
    circle(cx, cy, 30, glow, 'opacity="0.20"'),
    ellipse(cx, cy, 21, 24, body),
    ellipse(cx, cy, 9, 24, "none", 'stroke="rgba(60,20,20,0.35)" stroke-width="2" fill="none"'),
    rect(cx - 9, top + 8, 18, 6, "#7a4a21", 2),
    rect(cx - 9, cy + 22, 18, 6, "#7a4a21", 2),
    line(cx, cy + 28, cx, cy + 44, "#c0392b", 3),
    circle(cx, cy + 47, 4, "#e8b64c"),
  ].join("");
}

// A corked bottle standing on a shelf line at (cx, baseY).
export function bottle(cx, baseY, h, glass, liquid) {
  const w = 15;
  return [
    rect(cx - w / 2, baseY - h, w, h, glass, 4),
    rect(cx - w / 2 + 2, baseY - h * 0.62, w - 4, h * 0.62 - 2, liquid, 3),
    rect(cx - 4, baseY - h - 12, 8, 14, glass, 2),
    rect(cx - 5, baseY - h - 18, 10, 8, "#b07a3f", 2),
    rect(cx - w / 2 + 3, baseY - h + 6, 3, h - 16, "rgba(255,255,255,0.35)", 1.5),
  ].join("");
}

// A book with a coloured spine, bottom at baseY, optionally leaning.
export function book(x, baseY, w, h, spine, lean = 0) {
  const inner = [
    rect(x, baseY - h, w, h, spine, 2),
    rect(x + 3, baseY - h + 7, w - 6, 3, "rgba(255,240,200,0.75)"),
    rect(x + 3, baseY - 14, w - 6, 3, "rgba(255,240,200,0.55)"),
  ].join("");
  if (!lean) return inner;
  return group(inner, `transform="rotate(${lean} ${x + w / 2} ${baseY})"`);
}

// A potted plant: pot at (cx, baseY), leaves fanning up.
export function plant(cx, baseY, scale, pot, leaf, leafAlt) {
  const s = scale;
  const leaves = [-52, -30, -10, 12, 34, 54]
    .map((deg, i) => {
      const len = (58 - Math.abs(deg) * 0.35) * s;
      const rad = ((deg - 90) * Math.PI) / 180;
      const tx = cx + Math.cos(rad) * len;
      const ty = baseY - 26 * s + Math.sin(rad) * len;
      const mx = cx + Math.cos(rad) * len * 0.5 + (deg > 0 ? 7 : -7) * s;
      const my = baseY - 26 * s + Math.sin(rad) * len * 0.55;
      return path(
        `M ${cx} ${baseY - 24 * s} Q ${mx} ${my} ${tx} ${ty} Q ${mx + (deg > 0 ? -9 : 9) * s} ${my + 8 * s} ${cx} ${baseY - 24 * s} Z`,
        i % 2 ? leafAlt : leaf,
      );
    })
    .join("");
  return [
    leaves,
    poly(`${cx - 20 * s},${baseY - 26 * s} ${cx + 20 * s},${baseY - 26 * s} ${cx + 15 * s},${baseY} ${cx - 15 * s},${baseY}`, pot),
    rect(cx - 22 * s, baseY - 32 * s, 44 * s, 9 * s, pot, 3),
  ].join("");
}

// A round wall clock; hands point at hour/minute (12 = up).
export function clockFace(cx, cy, r, rim, face, hourAngle, minuteAngle) {
  const hand = (angle, len, width, colour) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return line(cx, cy, cx + Math.cos(rad) * len, cy + Math.sin(rad) * len, colour, width);
  };
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const rad = ((i * 30 - 90) * Math.PI) / 180;
    const inner = i % 3 === 0 ? r - 13 : r - 8;
    ticks += line(
      cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner,
      cx + Math.cos(rad) * (r - 4), cy + Math.sin(rad) * (r - 4),
      "#5a4632", i % 3 === 0 ? 3.5 : 2,
    );
  }
  return [
    circle(cx, cy, r + 7, rim),
    circle(cx, cy, r, face),
    ticks,
    hand(hourAngle, r * 0.52, 6, "#3a2c1e"),
    hand(minuteAngle, r * 0.78, 4, "#3a2c1e"),
    circle(cx, cy, 5, "#b03a2e"),
  ].join("");
}

// A gear with `teeth` teeth; rotate shifts the tooth phase.
export function gear(cx, cy, r, teeth, fill, rotate = 0) {
  let d = "";
  const steps = teeth * 2;
  for (let i = 0; i <= steps; i++) {
    const a0 = ((i / steps) * 360 + rotate) * (Math.PI / 180);
    const rr = i % 2 === 0 ? r : r * 0.82;
    d += `${i === 0 ? "M" : "L"} ${(cx + Math.cos(a0) * rr).toFixed(1)} ${(cy + Math.sin(a0) * rr).toFixed(1)} `;
  }
  return [
    path(d + "Z", fill),
    circle(cx, cy, r * 0.34, "rgba(0,0,0,0.28)"),
    circle(cx, cy, r * 0.16, fill),
  ].join("");
}

// A sitting cat in profile, facing right, feet at baseY. tailUp flips the tail.
export function cat(cx, baseY, body, tailUp = true, bell = true) {
  const tail = tailUp
    ? strokePath(`M ${cx - 26} ${baseY - 8} Q ${cx - 52} ${baseY - 34} ${cx - 40} ${baseY - 74}`, body, 11)
    : strokePath(`M ${cx - 26} ${baseY - 8} Q ${cx - 56} ${baseY - 2} ${cx - 66} ${baseY - 16}`, body, 11);
  return [
    tail,
    ellipse(cx, baseY - 30, 34, 32, body),
    ellipse(cx + 16, baseY - 52, 22, 30, body),
    circle(cx + 30, baseY - 88, 21, body),
    poly(`${cx + 16},${baseY - 102} ${cx + 20},${baseY - 124} ${cx + 30},${baseY - 106}`, body),
    poly(`${cx + 34},${baseY - 106} ${cx + 44},${baseY - 122} ${cx + 48},${baseY - 100}`, body),
    circle(cx + 38, baseY - 90, 3.2, "#1d1526"),
    strokePath(`M ${cx + 44} ${baseY - 80} q 6 3 10 0`, "#1d1526", 2),
    ellipse(cx + 30, baseY - 6, 17, 7, body),
    bell ? circle(cx + 34, baseY - 66, 6, "#e8b64c") : "",
    bell ? circle(cx + 34, baseY - 64, 2, "#8a5a12") : "",
  ].join("");
}

// A sleeping dog curled on a rug, nose toward the left.
export function dog(cx, baseY, body, earColour, earUp = false) {
  const ear = earUp
    ? poly(`${cx - 44},${baseY - 44} ${cx - 36},${baseY - 72} ${cx - 24},${baseY - 46}`, earColour)
    : ellipse(cx - 36, baseY - 34, 10, 20, earColour, `transform="rotate(18 ${cx - 36} ${baseY - 34})"`);
  return [
    ellipse(cx, baseY - 22, 62, 26, body),
    circle(cx - 52, baseY - 30, 24, body),
    ellipse(cx - 74, baseY - 22, 16, 11, body),
    circle(cx - 86, baseY - 26, 5, "#33241a"),
    ear,
    strokePath(`M ${cx - 58} ${baseY - 34} q 6 5 12 0`, "#33241a", 2.5),
    strokePath(`M ${cx + 58} ${baseY - 30} q 22 -4 26 12`, body, 10),
    ellipse(cx - 30, baseY - 4, 20, 7, body),
    ellipse(cx + 34, baseY - 4, 20, 7, body),
  ].join("");
}

// Wisps of steam rising from (cx, y).
export function steam(cx, y, count, colour = "rgba(255,255,255,0.75)") {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = cx + (i - (count - 1) / 2) * 17;
    out += strokePath(
      `M ${x} ${y} q -7 -14 0 -26 q 7 -12 0 -26`,
      colour, 4, 'fill="none" opacity="0.8"',
    );
  }
  return out;
}

// A string of bunting flags sagging between two points.
export function bunting(x1, y1, x2, y2, colours, flagW = 26) {
  const sag = 34;
  const midX = (x1 + x2) / 2;
  const midY = Math.max(y1, y2) + sag;
  let out = strokePath(`M ${x1} ${y1} Q ${midX} ${midY + sag} ${x2} ${y2}`, "#3a2c44", 2.5);
  const n = Math.max(3, Math.floor(Math.hypot(x2 - x1, y2 - y1) / (flagW + 8)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (midY + sag) + t * t * y2;
    out += poly(
      `${px - flagW / 2},${py} ${px + flagW / 2},${py} ${px},${py + flagW * 1.15}`,
      colours[i % colours.length],
    );
  }
  return out;
}

// A window with cross frame and a sky colour behind it.
export function windowPane(x, y, w, h, sky, frame) {
  return [
    rect(x - 6, y - 6, w + 12, h + 12, frame, 4),
    rect(x, y, w, h, sky),
    line(x + w / 2, y, x + w / 2, y + h, frame, 6),
    line(x, y + h / 2, x + w, y + h / 2, frame, 6),
  ].join("");
}
