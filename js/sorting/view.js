import { SORTING_ALGORITHMS } from "./algorithms.js";

function generateArray(size, pattern) {
  if (pattern === "nearly") {
    const arr = Array.from({ length: size }, (_, i) => Math.round(12 + (i / size) * 86));
    const swaps = Math.max(2, Math.floor(size / 8));
    for (let s = 0; s < swaps; s++) {
      const a = Math.floor(Math.random() * size);
      const b = Math.min(size - 1, Math.max(0, a + (Math.random() > 0.5 ? 1 : -1) * Math.ceil(Math.random() * 2)));
      [arr[a], arr[b]] = [arr[b], arr[a]];
    }
    return arr;
  }
  if (pattern === "reversed") {
    return Array.from({ length: size }, (_, i) => Math.round(98 - (i / size) * 86));
  }
  if (pattern === "few-unique") {
    const buckets = [18, 36, 56, 76, 94];
    return Array.from({ length: size }, () => buckets[Math.floor(Math.random() * buckets.length)]);
  }
  return Array.from({ length: size }, () => 8 + Math.floor(Math.random() * 91));
}

export function createSortingView({ stageEl, onMetrics, onStatus, onLine, onAlgoChange, player }) {
  let algo = "bubble";
  let size = 28;
  let pattern = "random";
  let baseArray = generateArray(size, pattern);
  let audioEnabled = false;
  let audioCtx = null;

  function playTone(value) {
    if (!audioEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.value = 180 + value * 5.2;
      gain.gain.value = 0.035;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.07);
      osc.stop(audioCtx.currentTime + 0.08);
    } catch {
      // Audio playback is optional
    }
  }

  function renderBars(arr, { comparing = [], swapping = [], sorted = [], pivot = -1 } = {}) {
    const maxVal = Math.max(...arr, 1);
    const cmpSet = new Set(comparing);
    const swpSet = new Set(swapping);
    const srtSet = new Set(sorted);
    const showLabels = arr.length <= 24;

    const fragment = document.createDocumentFragment();
    arr.forEach((value, idx) => {
      const bar = document.createElement("div");
      bar.className = "sort-bar";
      if (srtSet.has(idx)) bar.classList.add("is-sorted");
      else if (swpSet.has(idx)) bar.classList.add("is-swapping");
      else if (cmpSet.has(idx)) bar.classList.add("is-comparing");
      else if (idx === pivot) bar.classList.add("is-pivot");

      bar.style.height = `${Math.max(5, (value / maxVal) * 92)}%`;
      bar.title = `Index ${idx}: ${value}`;

      if (showLabels) {
        const label = document.createElement("span");
        label.className = "sort-bar-label";
        label.textContent = String(value);
        bar.appendChild(label);
      }
      fragment.appendChild(bar);
    });

    stageEl.innerHTML = "";
    stageEl.appendChild(fragment);
  }

  function buildSteps() {
    const generator = SORTING_ALGORITHMS[algo];
    return generator ? generator(baseArray) : [];
  }

  function resetToBase() {
    player.load(buildSteps());
    renderBars(baseArray);
    onMetrics([
      { label: "Comparisons", value: "0" },
      { label: "Writes / Swaps", value: "0" },
      { label: "Array Size", value: String(baseArray.length) },
      { label: "Steps", value: String(player.steps.length) },
    ]);
    onStatus(`Ready — ${baseArray.length} items`);
    onLine(-1);
  }

  function onStep(step, idx, total) {
    renderBars(step.array, step);
    if (step.swapping.length > 0) {
      playTone(step.array[step.swapping[0]]);
    }
    onMetrics([
      { label: "Comparisons", value: String(step.comparisons) },
      { label: "Writes / Swaps", value: String(step.swaps) },
      { label: "Array Size", value: String(step.array.length) },
      { label: "Step", value: `${idx + 1} / ${total}` },
    ]);
    onStatus(step.note || "Running...");
    onLine(step.line);
  }

  function randomize() {
    baseArray = generateArray(size, pattern);
    resetToBase();
  }

  function setAlgorithm(nextAlgo) {
    algo = nextAlgo;
    onAlgoChange(algo);
    resetToBase();
  }

  function setSize(nextSize) {
    size = Number(nextSize);
    randomize();
  }

  function setPattern(nextPattern) {
    pattern = nextPattern;
    randomize();
  }

  function toggleAudio() {
    audioEnabled = !audioEnabled;
    if (audioEnabled && !audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        audioEnabled = false;
      }
    }
    return audioEnabled;
  }

  function mount(toolbarEl) {
    toolbarEl.innerHTML = `
      <div class="control-group">
        <label class="control-label" for="sortAlgoSelect">Algorithm</label>
        <select class="control-select" id="sortAlgoSelect">
          <option value="bubble">Bubble Sort</option>
          <option value="selection">Selection Sort</option>
          <option value="insertion">Insertion Sort</option>
          <option value="merge">Merge Sort</option>
          <option value="quick">Quick Sort</option>
          <option value="heap">Heap Sort</option>
        </select>
      </div>
      <div class="control-group">
        <label class="control-label" for="sortPatternSelect">Input</label>
        <select class="control-select" id="sortPatternSelect">
          <option value="random">Random</option>
          <option value="nearly">Nearly Sorted</option>
          <option value="reversed">Reversed</option>
          <option value="few-unique">Few Unique</option>
        </select>
      </div>
      <div class="control-group">
        <label class="control-label" for="sortSizeRange">Size</label>
        <input class="control-range" id="sortSizeRange" type="range" min="8" max="64" value="${size}">
        <span class="range-value" id="sortSizeVal">${size}</span>
      </div>
      <span class="toolbar-spacer"></span>
      <button type="button" class="btn btn-toggle ${audioEnabled ? "active" : ""}" id="sortAudioBtn">Sound</button>
      <button type="button" class="btn" id="sortShuffleBtn">Shuffle</button>
    `;

    const algoSel = toolbarEl.querySelector("#sortAlgoSelect");
    const patSel = toolbarEl.querySelector("#sortPatternSelect");
    const sizeRange = toolbarEl.querySelector("#sortSizeRange");
    const sizeVal = toolbarEl.querySelector("#sortSizeVal");
    const audioBtn = toolbarEl.querySelector("#sortAudioBtn");
    const shuffleBtn = toolbarEl.querySelector("#sortShuffleBtn");

    algoSel.value = algo;
    patSel.value = pattern;

    algoSel.addEventListener("change", () => setAlgorithm(algoSel.value));
    patSel.addEventListener("change", () => setPattern(patSel.value));
    sizeRange.addEventListener("input", () => {
      sizeVal.textContent = sizeRange.value;
      setSize(sizeRange.value);
    });
    audioBtn.addEventListener("click", () => {
      const enabled = toggleAudio();
      audioBtn.classList.toggle("active", enabled);
    });
    shuffleBtn.addEventListener("click", randomize);

    onAlgoChange(algo);
    resetToBase();
  }

  return {
    title: "Sorting Algorithms",
    legend: [
      { cls: "sw-default", label: "Unsorted" },
      { cls: "sw-compare", label: "Comparing" },
      { cls: "sw-swap", label: "Swapping / Writing" },
      { cls: "sw-pivot", label: "Pivot / Key" },
      { cls: "sw-sorted", label: "Sorted" },
    ],
    mount,
    onStep,
    reset: resetToBase,
    preparePlay: () => {
      if (!player.hasSteps()) resetToBase();
    },
    getAlgo: () => algo,
  };
}
