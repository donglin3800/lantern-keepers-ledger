// game.js — state, input and the lantern clock for The Lantern Keeper's
// Ledger. Scenes paint themselves (scenes.js); this file runs the hunt:
// clicks and keyboard guesses, combo scoring, hints, pause, win and lose.

import { SCENES } from "./scenes.js";
import {
  playFind, playMiss, playHint, playClick, playWin, playLose, playTick,
  setMuted, isMuted,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const els = {
  tabs: $("scene-tabs"),
  score: $("score"), combo: $("combo"), best: $("best"),
  remaining: $("remaining"), remainingWord: $("remaining-word"),
  pips: $("found-pips"),
  clockFill: $("clock-fill"), clockTime: $("clock-time"),
  hint: $("hint-button"), hintsLeft: $("hints-left"),
  pause: $("pause-button"), restart: $("restart-button"), sound: $("sound-button"),
  left: $("wrap-left"), right: $("wrap-right"),
  toast: $("toast"),
  overlay: $("overlay"), overlayTitle: $("overlay-title"),
  overlayStars: $("overlay-stars"), overlayText: $("overlay-text"),
  overlayPrimary: $("overlay-primary"), overlaySecondary: $("overlay-secondary"),
};

const state = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  best: loadBest(),
  combo: 0,
  mistakes: 0,
  hints: 3,
  timeLeft: 0,
  playing: false,
  paused: false,
  finished: false,
  hintIndex: -1,
  hintUntil: 0,
  missMarks: [],
  reticle: { side: "right", x: 320, y: 240, shown: false },
  stars: SCENES.map(() => 0),
  lastTickSecond: -1,
};

function loadBest() {
  try { return Number(localStorage.getItem("lantern-ledger-best")) || 0; }
  catch { return 0; }
}

function saveBest() {
  try { localStorage.setItem("lantern-ledger-best", String(state.best)); }
  catch { /* private mode: the ledger forgets, the game goes on */ }
}

function scene() { return SCENES[state.sceneIndex]; }
function remaining() { return scene().diffs.length - state.found.size; }

// ------------------------------------------------------------------ painting
function markerSvg(diff, order) {
  const bx = Math.min(616, diff.x + diff.r * 0.72);
  const by = Math.max(24, diff.y - diff.r * 0.72);
  return `<circle class="marker-ring" cx="${diff.x}" cy="${diff.y}" r="${diff.r}"/>` +
    `<circle class="marker-badge" cx="${bx}" cy="${by}" r="13"/>` +
    `<text class="marker-num" x="${bx}" y="${by + 1}" font-size="15">${order}</text>`;
}

function panelSvg(alt, side) {
  let inner = scene().paint(alt);
  let order = 0;
  scene().diffs.forEach((diff, i) => {
    if (state.found.has(i)) inner += markerSvg(diff, ++order);
  });
  if (state.hintIndex >= 0 && performance.now() < state.hintUntil) {
    const d = scene().diffs[state.hintIndex];
    inner += `<circle class="hint-ring" cx="${d.x}" cy="${d.y}" r="${d.r + 16}"/>`;
  }
  for (const miss of state.missMarks) {
    if (miss.side !== side) continue;
    const k = 13;
    inner += `<path class="miss-x" d="M ${miss.x - k} ${miss.y - k} L ${miss.x + k} ${miss.y + k} ` +
      `M ${miss.x + k} ${miss.y - k} L ${miss.x - k} ${miss.y + k}"/>`;
  }
  if (state.reticle.shown && state.reticle.side === side && state.playing && !state.paused) {
    const { x, y } = state.reticle;
    inner += `<circle class="reticle" cx="${x}" cy="${y}" r="26"/>` +
      `<circle class="reticle-dot" cx="${x}" cy="${y}" r="3.5"/>` +
      `<path class="reticle" d="M ${x - 38} ${y} L ${x - 30} ${y} M ${x + 30} ${y} L ${x + 38} ${y} ` +
      `M ${x} ${y - 38} L ${x} ${y - 30} M ${x} ${y + 30} L ${x} ${y + 38}"/>`;
  }
  return `<svg viewBox="0 0 640 480" role="img" aria-label="${scene().title}">${inner}</svg>`;
}

function paintPanels() {
  els.left.innerHTML = panelSvg(false, "left");
  els.right.innerHTML = panelSvg(true, "right");
}

// ----------------------------------------------------------------------- HUD
function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function paintHud() {
  els.score.textContent = state.score.toLocaleString("en-US");
  els.best.textContent = state.best.toLocaleString("en-US");
  els.combo.textContent = `×${1 + Math.min(state.combo, 8)}`;
  els.combo.classList.toggle("hot", state.combo >= 3);
  els.remaining.textContent = remaining();
  els.remainingWord.textContent = remaining() === 1 ? "still hidden" : "still hidden";
  els.pips.innerHTML = scene().diffs
    .map((_, i) => `<span class="pip${state.found.has(i) ? " found" : ""}"></span>`)
    .join("");
  const total = scene().seconds;
  const frac = Math.max(0, Math.min(1, state.timeLeft / total));
  els.clockFill.style.width = `${frac * 100}%`;
  els.clockFill.classList.toggle("low", state.timeLeft <= 30);
  els.clockTime.textContent = formatTime(state.timeLeft);
  els.clockTime.classList.toggle("low", state.timeLeft <= 30);
  els.hintsLeft.textContent = `(${state.hints})`;
  els.hint.disabled = state.hints <= 0 || !state.playing || state.paused || state.finished;
  els.pause.textContent = state.paused ? "Resume" : "Pause";
}

function paintTabs() {
  els.tabs.innerHTML = SCENES.map((s, i) => {
    const stars = "★".repeat(state.stars[i]) + "☆".repeat(3 - state.stars[i]);
    return `<button type="button" class="scene-tab${i === state.sceneIndex ? " active" : ""}" data-scene="${i}">` +
      `<span class="tab-title">${i + 1}. ${s.title}</span>` +
      `<span class="tab-sub">${s.subtitle}</span>` +
      `<span class="tab-meta">${s.diffs.length} differences · ${stars}</span></button>`;
  }).join("");
  els.tabs.querySelectorAll(".scene-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      playClick();
      startScene(Number(tab.dataset.scene), true);
    });
  });
}

function toast(message) { els.toast.textContent = message; }

// ------------------------------------------------------------------ game flow
function startScene(index, resetScore) {
  state.sceneIndex = index;
  state.found = new Set();
  state.combo = 0;
  state.mistakes = 0;
  state.hints = 3;
  state.timeLeft = scene().seconds;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hintIndex = -1;
  state.missMarks = [];
  state.reticle = { side: "right", x: 320, y: 240, shown: false };
  state.lastTickSecond = -1;
  if (resetScore) state.score = 0;
  els.overlay.hidden = true;
  paintTabs();
  paintPanels();
  paintHud();
  toast(`${scene().title}: ${scene().diffs.length} differences hide between the twins.`);
}

function starsForWin() {
  let stars = 3;
  if (state.mistakes >= 3 || state.hints < 3) stars = 2;
  if (state.mistakes >= 7 || state.timeLeft < 20) stars = 1;
  return stars;
}

function finishScene(won) {
  state.playing = false;
  state.finished = true;
  state.hintIndex = -1;
  if (won) {
    const bonus = Math.round(state.timeLeft) * 2;
    state.score += bonus;
    const stars = starsForWin();
    state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], stars);
    if (state.score > state.best) { state.best = state.score; saveBest(); }
    playWin();
    const last = state.sceneIndex === SCENES.length - 1;
    els.overlayTitle.textContent = last ? "The ledger is complete" : "Picture complete";
    els.overlayStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    els.overlayText.textContent =
      `Every difference in ${scene().title} found with ${formatTime(state.timeLeft)} of lantern light to spare ` +
      `(+${bonus} bonus). ${state.mistakes} miss${state.mistakes === 1 ? "" : "es"}, ` +
      `${3 - state.hints} hint${state.hints === 2 ? "" : "s"} used. Score ${state.score.toLocaleString("en-US")}.` +
      (last ? " All four pictures are yours — the keeper bows." : "");
    els.overlayPrimary.textContent = last ? "Start the ledger over" : "Next picture";
    els.overlaySecondary.textContent = "Play it again";
  } else {
    playLose();
    els.overlayTitle.textContent = "The lantern burned down";
    els.overlayStars.textContent = "☆☆☆";
    els.overlayText.textContent =
      `${remaining()} difference${remaining() === 1 ? "" : "s"} in ${scene().title} stayed hidden. ` +
      `The keeper relights the lantern — try the picture again.`;
    els.overlayPrimary.textContent = "Relight and retry";
    els.overlaySecondary.textContent = "Choose another picture";
  }
  els.overlay.hidden = false;
  paintTabs();
  paintPanels();
  paintHud();
}

function guess(x, y, side) {
  if (!state.playing || state.paused || state.finished) return;
  const diffs = scene().diffs;
  let hit = -1;
  let hitDist = Infinity;
  diffs.forEach((diff, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r + 16 && dist < hitDist) { hit = i; hitDist = dist; }
  });
  if (hit >= 0) {
    state.found.add(hit);
    state.combo += 1;
    const gained = 100 + Math.min(state.combo - 1, 8) * 25;
    state.score += gained;
    if (state.hintIndex === hit) state.hintIndex = -1;
    playFind(state.combo);
    toast(`Found it — ${diffs[hit].label}. +${gained} points, ${remaining()} still hidden.`);
    paintPanels();
    paintHud();
    if (remaining() === 0) finishScene(true);
    return;
  }
  // A click on an already-found difference is a gentle no-op, not a miss.
  const already = diffs.some((diff, i) =>
    state.found.has(i) && Math.hypot(x - diff.x, y - diff.y) <= diff.r + 10);
  if (already) {
    toast("That one is already ringed in gold. Keep hunting.");
    return;
  }
  state.combo = 0;
  state.mistakes += 1;
  state.score = Math.max(0, state.score - 25);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.missMarks.push({ x, y, side, until: performance.now() + 900 });
  playMiss();
  const wrap = side === "left" ? els.left : els.right;
  wrap.classList.remove("shake");
  void wrap.offsetWidth;
  wrap.classList.add("shake");
  toast("The twins agree there. −25 points, −5 seconds of lantern light.");
  paintPanels();
  paintHud();
  if (state.timeLeft <= 0) finishScene(false);
}

function useHint() {
  if (!state.playing || state.paused || state.finished || state.hints <= 0) return;
  const unfound = scene().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!unfound.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 60);
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2600;
  playHint();
  toast("The keeper's ring glows around one hidden difference. −60 points.");
  paintPanels();
  paintHud();
}

function togglePause() {
  if (!state.playing || state.finished) return;
  state.paused = !state.paused;
  if (state.paused) {
    els.overlayTitle.textContent = "Paused";
    els.overlayStars.textContent = "";
    els.overlayText.textContent = "The lantern waits. The twins are not going anywhere.";
    els.overlayPrimary.textContent = "Resume";
    els.overlaySecondary.textContent = "Restart picture";
    els.overlay.hidden = false;
  } else {
    els.overlay.hidden = true;
  }
  paintHud();
}

// ---------------------------------------------------------------------- input
function panelPoint(event, wrap) {
  const box = wrap.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * 640,
    y: ((event.clientY - box.top) / box.height) * 480,
  };
}

for (const [wrap, side] of [[els.left, "left"], [els.right, "right"]]) {
  wrap.addEventListener("click", (event) => {
    const point = panelPoint(event, wrap);
    state.reticle = { side, x: point.x, y: point.y, shown: false };
    guess(point.x, point.y, side);
  });
  wrap.addEventListener("focus", () => {
    // No repaint here: replacing the panel's SVG between mousedown and
    // mouseup would swallow the click that focused it. The reticle appears
    // on the first arrow key instead.
    state.reticle.side = side;
  });
}

els.hint.addEventListener("click", useHint);
els.pause.addEventListener("click", togglePause);
els.restart.addEventListener("click", () => { playClick(); startScene(state.sceneIndex, false); });
els.sound.addEventListener("click", () => {
  setMuted(!isMuted());
  els.sound.textContent = isMuted() ? "Sound off" : "Sound on";
  els.sound.setAttribute("aria-pressed", String(isMuted()));
  if (!isMuted()) playClick();
});

els.overlayPrimary.addEventListener("click", () => {
  playClick();
  if (state.paused) { togglePause(); return; }
  if (!state.finished) return;
  const won = remaining() === 0;
  if (!won) { startScene(state.sceneIndex, false); return; }
  if (state.sceneIndex === SCENES.length - 1) startScene(0, true);
  else startScene(state.sceneIndex + 1, false);
});

els.overlaySecondary.addEventListener("click", () => {
  playClick();
  if (state.paused) state.paused = false;
  if (state.finished && remaining() > 0) {
    els.overlay.hidden = true;
    toast("Pick any picture from the tabs above.");
    state.finished = false;
    return;
  }
  startScene(state.sceneIndex, false);
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key >= "1" && key <= "4") {
    startScene(Number(key) - 1, true);
    return;
  }
  if (key === "h") { useHint(); return; }
  if (key === "p") { togglePause(); return; }
  if (key === "r") { startScene(state.sceneIndex, false); return; }
  if (key === "m") { els.sound.click(); return; }
  if (event.key === "Tab" && (document.activeElement === els.left || document.activeElement === els.right)) {
    event.preventDefault();
    const next = state.reticle.side === "left" ? els.right : els.left;
    next.focus();
    return;
  }
  const step = event.shiftKey ? 42 : 16;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    state.reticle.shown = true;
    state.reticle.x = Math.max(8, Math.min(632, state.reticle.x + moves[key][0]));
    state.reticle.y = Math.max(8, Math.min(472, state.reticle.y + moves[key][1]));
    paintPanels();
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    if (document.activeElement === els.left || document.activeElement === els.right || state.reticle.shown) {
      event.preventDefault();
      guess(state.reticle.x, state.reticle.y, state.reticle.side);
    }
  }
});

// ------------------------------------------------------------------ the clock
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  let dirty = false;
  if (state.playing && !state.paused && !state.finished) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
      dirty = true;
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      finishScene(false);
    }
  }
  if (state.hintIndex >= 0 && now >= state.hintUntil) {
    state.hintIndex = -1;
    paintPanels();
  }
  if (state.missMarks.length && now >= state.missMarks[0].until) {
    state.missMarks = state.missMarks.filter((m) => now < m.until);
    paintPanels();
  }
  if (dirty) paintHud();
  requestAnimationFrame(frame);
}

// Screenshot staging, the same trick the kit starter uses: ?shot=<scene>
// &found=<n> opens a picture mid-hunt so its screenshots are real renders of
// the game being played, markers, counter and all.
function stageFromQuery() {
  const query = new URLSearchParams(location.search);
  if (!query.has("shot")) return false;
  const index = Math.max(0, Math.min(SCENES.length - 1, Number(query.get("shot")) || 0));
  startScene(index, true);
  const foundCount = Math.max(0, Math.min(scene().diffs.length - 2, Number(query.get("found")) || 0));
  // Spread the staged finds across the picture instead of clustering them.
  const order = scene().diffs.map((_, i) => i)
    .sort((a, b) => ((a * 5) % scene().diffs.length) - ((b * 5) % scene().diffs.length));
  for (let i = 0; i < foundCount; i++) state.found.add(order[i]);
  state.combo = foundCount;
  state.score = foundCount * 125;
  state.timeLeft = scene().seconds * 0.68;
  state.playing = true;
  toast(`Found it — ${scene().diffs[order[foundCount - 1]]?.label ?? "keep hunting"}. ` +
    `${remaining()} still hidden.`);
  paintPanels();
  paintHud();
  return true;
}

if (!stageFromQuery()) startScene(0, true);
requestAnimationFrame(frame);
