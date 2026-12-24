import { PATHFINDING_ALGORITHMS, generateMazeWalls, keyOf } from "./algorithms.js";

export function createPathfindingView({ stageEl, onMetrics, onStatus, onLine, onAlgoChange, player }) {
  const rows = 19;
  const cols = 33;
  let algo = "astar";
  let start = { r: 9, c: 5 };
  let end = { r: 9, c: 27 };
  let walls = new Set();
  let weights = new Set();
  let drawMode = "wall"; // "wall" | "weight"
  let pointerMode = null; // "draw" | "erase" | "start" | "end"
  let cellEls = new Map();
  let pointerUpBound = false;

  function buildGridDOM() {
    stageEl.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "grid-stage-wrap";
    const grid = document.createElement("div");
    grid.className = "path-grid";
    grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;
    cellEls = new Map();

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const key = keyOf(r, c);
        const cell = document.createElement("div");
        cell.className = "grid-cell";
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          handlePointerDown(r, c);
        });
        cell.addEventListener("pointerenter", () => handlePointerEnter(r, c));
        grid.appendChild(cell);
        cellEls.set(key, cell);
      }
    }

    if (!pointerUpBound) {
      window.addEventListener("pointerup", () => {
        pointerMode = null;
      });
      pointerUpBound = true;
    }

    wrap.appendChild(grid);
    stageEl.appendChild(wrap);
    paintBaseClasses();
  }

  function paintBaseClasses() {
    const startKey = keyOf(start.r, start.c);
    const endKey = keyOf(end.r, end.c);
    cellEls.forEach((el, key) => {
      el.className = "grid-cell";
      if (key === startKey) el.classList.add("cell-start");
      else if (key === endKey) el.classList.add("cell-end");
      else if (walls.has(key)) el.classList.add("cell-wall");
      else if (weights.has(key)) el.classList.add("cell-weight");
    });
  }

  function handlePointerDown(r, c) {
    const key = keyOf(r, c);
    if (r === start.r && c === start.c) {
      pointerMode = "start";
      return;
    }
    if (r === end.r && c === end.c) {
      pointerMode = "end";
      return;
    }
    if (drawMode === "weight") {
      pointerMode = weights.has(key) ? "erase-weight" : "draw-weight";
      applyCellEdit(r, c);
    } else {
      pointerMode = walls.has(key) ? "erase-wall" : "draw-wall";
      applyCellEdit(r, c);
    }
  }

  function handlePointerEnter(r, c) {
    if (!pointerMode) return;
    if (pointerMode === "start") {
      if ((r === end.r && c === end.c) || walls.has(keyOf(r, c))) return;
      start = { r, c };
      paintBaseClasses();
      prepareSteps();
      return;
    }
    if (pointerMode === "end") {
      if ((r === start.r && c === start.c) || walls.has(keyOf(r, c))) return;
      end = { r, c };
      paintBaseClasses();
      prepareSteps();
      return;
    }
    applyCellEdit(r, c);
  }

  function applyCellEdit(r, c) {
    const key = keyOf(r, c);
    if (key === keyOf(start.r, start.c) || key === keyOf(end.r, end.c)) return;
    if (pointerMode === "draw-wall") {
      weights.delete(key);
      walls.add(key);
    } else if (pointerMode === "erase-wall") {
      walls.delete(key);
    } else if (pointerMode === "draw-weight") {
      walls.delete(key);
      weights.add(key);
    } else if (pointerMode === "erase-weight") {
      weights.delete(key);
    }
    paintBaseClasses();
    prepareSteps();
  }

  function prepareSteps() {
    const result = PATHFINDING_ALGORITHMS[algo]({ rows, cols, start, end, walls, weights });
    player.load(result.steps);
    onMetrics([
      { label: "Visited Nodes", value: "0" },
      { label: "Path Length", value: "—" },
      { label: "Total Cost", value: "—" },
      { label: "Walls", value: String(walls.size) },
    ]);
    onStatus("Draw walls/weights or press Play");
    onLine(-1);
  }

  function onStep(step) {
    paintBaseClasses();
    const startKey = keyOf(start.r, start.c);
    const endKey = keyOf(end.r, end.c);

    for (const k of step.visited) {
      if (k === startKey || k === endKey) continue;
      cellEls.get(k)?.classList.add("cell-visited");
    }
    for (const k of step.frontier) {
      if (k === startKey || k === endKey) continue;
      cellEls.get(k)?.classList.add("cell-frontier");
    }
    for (const k of step.path) {
      if (k === startKey || k === endKey) continue;
      const el = cellEls.get(k);
      if (el) {
        el.classList.remove("cell-visited", "cell-frontier");
        el.classList.add("cell-path");
      }
    }

    onMetrics([
      { label: "Visited Nodes", value: String(step.visited.length) },
      { label: "Path Length", value: step.path.length ? String(Math.max(0, step.path.length - 1)) : "—" },
      { label: "Total Cost", value: step.cost ? String(step.cost) : "—" },
      { label: "Walls", value: String(walls.size) },
    ]);
    onStatus(step.note || "Searching...");
    onLine(step.line);
  }

  function resetPathOnly() {
    paintBaseClasses();
    prepareSteps();
  }

  function clearBoard() {
    walls = new Set();
    weights = new Set();
    paintBaseClasses();
    prepareSteps();
  }

  function generateMaze() {
    weights = new Set();
    walls = generateMazeWalls(rows, cols, start, end);
    paintBaseClasses();
    prepareSteps();
  }

  function mount(toolbarEl) {
    toolbarEl.innerHTML = `
      <div class="control-group">
        <label class="control-label" for="pathAlgoSelect">Algorithm</label>
        <select class="control-select" id="pathAlgoSelect">
          <option value="astar">A* Search</option>
          <option value="dijkstra">Dijkstra</option>
          <option value="bfs">BFS</option>
          <option value="dfs">DFS</option>
          <option value="greedy">Greedy Best-First</option>
        </select>
      </div>
      <div class="control-group">
        <button type="button" class="btn btn-toggle ${drawMode === "wall" ? "active" : ""}" id="drawWallBtn">Wall</button>
        <button type="button" class="btn btn-toggle ${drawMode === "weight" ? "active" : ""}" id="drawWeightBtn">Weight (5)</button>
      </div>
      <span class="toolbar-spacer"></span>
      <button type="button" class="btn" id="mazeBtn">Maze</button>
      <button type="button" class="btn" id="clearPathBtn">Clear Path</button>
      <button type="button" class="btn" id="clearBoardBtn">Clear Board</button>
    `;

    const algoSel = toolbarEl.querySelector("#pathAlgoSelect");
    const wallBtn = toolbarEl.querySelector("#drawWallBtn");
    const weightBtn = toolbarEl.querySelector("#drawWeightBtn");

    algoSel.value = algo;
    algoSel.addEventListener("change", () => {
      algo = algoSel.value;
      onAlgoChange(algo);
      resetPathOnly();
    });
    wallBtn.addEventListener("click", () => {
      drawMode = "wall";
      wallBtn.classList.add("active");
      weightBtn.classList.remove("active");
    });
    weightBtn.addEventListener("click", () => {
      drawMode = "weight";
      weightBtn.classList.add("active");
      wallBtn.classList.remove("active");
    });
    toolbarEl.querySelector("#mazeBtn").addEventListener("click", generateMaze);
    toolbarEl.querySelector("#clearPathBtn").addEventListener("click", resetPathOnly);
    toolbarEl.querySelector("#clearBoardBtn").addEventListener("click", clearBoard);

    buildGridDOM();
    onAlgoChange(algo);
    prepareSteps();
  }

  return {
    title: "Pathfinding Grid",
    legend: [
      { cls: "sw-sorted", label: "Start (drag)" },
      { cls: "sw-swap", label: "Target (drag)" },
      { cls: "sw-wall", label: "Wall" },
      { cls: "sw-weight", label: "Weight (cost 5)" },
      { cls: "sw-visited", label: "Visited" },
      { cls: "sw-path", label: "Shortest Path" },
    ],
    mount,
    onStep,
    reset: resetPathOnly,
    preparePlay: () => {
      if (!player.hasSteps()) prepareSteps();
    },
    getAlgo: () => algo,
  };
}
