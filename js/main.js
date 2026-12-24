import { ALGORITHM_INFO } from "./info.js";
import { StepPlayer } from "./state.js";
import { createSortingView } from "./sorting/view.js";
import { createPathfindingView } from "./pathfinding/view.js";
import { createTreeView } from "./trees/view.js";
import { createGraphView } from "./graphs/view.js";

const stageTitle = document.getElementById("stageTitle");
const stageStatus = document.getElementById("stageStatus");
const stageContainer = document.getElementById("stageContainer");
const moduleToolbar = document.getElementById("moduleToolbar");
const legendRow = document.getElementById("legendRow");
const metricsGrid = document.getElementById("metricsGrid");
const algoName = document.getElementById("algoName");
const algoDesc = document.getElementById("algoDesc");
const complexityBody = document.getElementById("complexityBody");
const pseudocodeBox = document.getElementById("pseudocodeBox");
const playPauseBtn = document.getElementById("playPauseBtn");
const stepBackBtn = document.getElementById("stepBackBtn");
const stepFwdBtn = document.getElementById("stepFwdBtn");
const resetBtn = document.getElementById("resetBtn");
const speedRange = document.getElementById("speedRange");
const speedValue = document.getElementById("speedValue");
const progressFill = document.getElementById("progressFill");
const themeToggle = document.getElementById("themeToggle");
const tabButtons = document.querySelectorAll(".tab-btn");

let activeModuleKey = "sorting";
let activeView = null;

function renderMetrics(items) {
  metricsGrid.innerHTML = items
    .map(
      (item) => `
      <div class="metric-box">
        <span class="metric-label">${item.label}</span>
        <span class="metric-value">${item.value}</span>
      </div>`
    )
    .join("");
}

function renderStatus(text) {
  stageStatus.textContent = text;
}

function renderLegend(items) {
  legendRow.innerHTML = items
    .map(
      (item) => `
      <span class="legend-item">
        <span class="legend-swatch ${item.cls}"></span>
        <span>${item.label}</span>
      </span>`
    )
    .join("");
}

function renderAlgoInfo(moduleKey, algoKey) {
  const info = ALGORITHM_INFO[moduleKey]?.[algoKey];
  if (!info) return;
  algoName.textContent = info.name;
  algoDesc.textContent = info.description;
  complexityBody.innerHTML = `
    <tr><td>Best Time</td><td>${info.best}</td></tr>
    <tr><td>Average Time</td><td>${info.average}</td></tr>
    <tr><td>Worst Time</td><td>${info.worst}</td></tr>
    <tr><td>Space</td><td>${info.space}</td></tr>
    <tr><td>Property</td><td>${info.stable}</td></tr>
  `;
  pseudocodeBox.innerHTML = info.pseudocode
    .map((line, idx) => `<span class="code-line" data-line="${idx}">${line}</span>`)
    .join("");
}

function highlightLine(lineIdx) {
  pseudocodeBox.querySelectorAll(".code-line").forEach((el) => {
    el.classList.toggle("is-active", Number(el.dataset.line) === lineIdx);
  });
}

const player = new StepPlayer({
  onRender: (step, idx, total) => activeView?.onStep(step, idx, total),
  onStatusChange: (status) => {
    if (status === "running") {
      playPauseBtn.textContent = "Pause";
    } else if (status === "done") {
      playPauseBtn.textContent = "Replay";
    } else {
      playPauseBtn.textContent = "Play";
    }
  },
  onProgress: (current, total) => {
    const pct = total > 0 ? Math.min(100, (current / total) * 100) : 0;
    progressFill.style.width = `${pct}%`;
  },
});
player.setSpeed(Number(speedRange.value));

const views = {
  sorting: createSortingView({
    stageEl: stageContainer,
    onMetrics: renderMetrics,
    onStatus: renderStatus,
    onLine: highlightLine,
    onAlgoChange: (algo) => renderAlgoInfo("sorting", algo),
    player,
  }),
  pathfinding: createPathfindingView({
    stageEl: stageContainer,
    onMetrics: renderMetrics,
    onStatus: renderStatus,
    onLine: highlightLine,
    onAlgoChange: (algo) => renderAlgoInfo("pathfinding", algo),
    player,
  }),
  trees: createTreeView({
    stageEl: stageContainer,
    onMetrics: renderMetrics,
    onStatus: renderStatus,
    onLine: highlightLine,
    onAlgoChange: (algo) => renderAlgoInfo("trees", algo),
    player,
  }),
  graphs: createGraphView({
    stageEl: stageContainer,
    onMetrics: renderMetrics,
    onStatus: renderStatus,
    onLine: highlightLine,
    onAlgoChange: (algo) => renderAlgoInfo("graphs", algo),
    player,
  }),
};

function switchModule(moduleKey) {
  if (!views[moduleKey]) return;
  player.clear();
  activeModuleKey = moduleKey;
  activeView = views[moduleKey];

  tabButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.module === moduleKey);
  });

  stageContainer.className = moduleKey === "sorting" ? "sorting-stage" : "";
  stageTitle.textContent = activeView.title;
  renderLegend(activeView.legend);
  activeView.mount(moduleToolbar);
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchModule(btn.dataset.module));
});

playPauseBtn.addEventListener("click", () => {
  activeView?.preparePlay();
  player.toggle();
});

stepBackBtn.addEventListener("click", () => player.stepBackward());
stepFwdBtn.addEventListener("click", () => {
  activeView?.preparePlay();
  player.pause();
  player.stepForward();
});
resetBtn.addEventListener("click", () => activeView?.reset());

speedRange.addEventListener("input", () => {
  speedValue.textContent = speedRange.value;
  player.setSpeed(Number(speedRange.value));
});

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  try {
    localStorage.setItem("dsa-viz-theme", theme);
  } catch {
    // Storage optional
  }
}

let savedTheme = "dark";
try {
  savedTheme = localStorage.getItem("dsa-viz-theme") || "dark";
} catch {
  savedTheme = "dark";
}
applyTheme(savedTheme === "light" ? "light" : "dark");

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

document.addEventListener("keydown", (e) => {
  if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
  if (e.code === "Space") {
    e.preventDefault();
    activeView?.preparePlay();
    player.toggle();
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    activeView?.preparePlay();
    player.pause();
    player.stepForward();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    player.stepBackward();
  } else if (e.key === "r" || e.key === "R") {
    e.preventDefault();
    activeView?.reset();
  }
});

switchModule(activeModuleKey);
