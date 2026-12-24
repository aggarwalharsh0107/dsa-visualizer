import { GRAPH_ALGORITHMS, getPresetGraph, edgeKey } from "./algorithms.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

export function createGraphView({ stageEl, onMetrics, onStatus, onLine, onAlgoChange, player }) {
  let algo = "dijkstra";
  let preset = "weighted";
  let graph = getPresetGraph(preset);
  let startNode = graph.nodes[0].id;
  let svg = null;
  let stripEl = null;

  function renderGraph(state = {}) {
    if (!svg) return;
    svg.innerHTML = "";
    const defs = svgEl("defs");
    const marker = svgEl("marker", {
      id: "arrow",
      viewBox: "0 0 10 10",
      refX: 28,
      refY: 5,
      markerWidth: 6,
      markerHeight: 6,
      orient: "auto-start-reverse",
    });
    marker.appendChild(svgEl("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "var(--border-strong)" }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
    const selectedSet = new Set(state.selectedEdges || []);
    const rejectedSet = new Set(state.rejectedEdges || []);
    const visitedSet = new Set(state.visitedNodes || []);
    const finalSet = new Set(state.finalNodes || []);

    for (const e of graph.edges) {
      const a = nodeMap.get(e.u);
      const b = nodeMap.get(e.v);
      if (!a || !b) continue;
      const ek = edgeKey(e.u, e.v, graph.directed);
      const g = svgEl("g", { class: "graph-edge" });
      if (state.consideringEdge === ek) g.classList.add("is-considering");
      else if (selectedSet.has(ek)) g.classList.add("is-selected");
      else if (rejectedSet.has(ek)) g.classList.add("is-rejected");

      const line = svgEl("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y });
      if (graph.directed) line.setAttribute("marker-end", "url(#arrow)");
      g.appendChild(line);

      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      g.appendChild(svgEl("rect", { x: mx - 12, y: my - 10, width: 24, height: 20, rx: 6, class: "graph-weight-bg" }));
      const wt = svgEl("text", { x: mx, y: my, class: "graph-weight-text" });
      wt.textContent = String(e.w);
      g.appendChild(wt);
      svg.appendChild(g);
    }

    for (const n of graph.nodes) {
      const g = svgEl("g", { class: "graph-node" });
      if (finalSet.has(n.id)) g.classList.add("is-final");
      else if (state.activeNode === n.id) g.classList.add("is-active");
      else if (visitedSet.has(n.id)) g.classList.add("is-visited");
      if (n.id === startNode) g.classList.add("is-selected");

      g.appendChild(svgEl("circle", { cx: n.x, cy: n.y, r: 22 }));
      const label = svgEl("text", { x: n.x, y: n.y });
      label.textContent = n.id;
      g.appendChild(label);
      g.addEventListener("click", () => {
        startNode = n.id;
        prepareSteps();
      });
      svg.appendChild(g);
    }
  }

  function updateStrip(text) {
    if (!stripEl) return;
    stripEl.innerHTML = text
      ? `<span class="traversal-chip">${text}</span>`
      : `<span style="color:var(--text-muted)">Click any node to set the source vertex, then press Play.</span>`;
  }

  function prepareSteps() {
    const result = GRAPH_ALGORITHMS[algo](graph, startNode);
    player.load(result.steps);
    renderGraph();
    updateStrip("");
    onMetrics([
      { label: "Vertices", value: String(graph.nodes.length) },
      { label: "Edges", value: String(graph.edges.length) },
      { label: "Source", value: startNode },
      { label: "Steps", value: String(player.steps.length) },
    ]);
    onStatus(`Ready — click a node to change source (${startNode})`);
    onLine(-1);
  }

  function onStep(step, idx, total) {
    renderGraph(step);
    updateStrip(step.summary || "");
    onMetrics([
      { label: "Vertices", value: String(graph.nodes.length) },
      { label: "Edges", value: String(graph.edges.length) },
      { label: "Source", value: startNode },
      { label: "Step", value: `${idx + 1} / ${total}` },
    ]);
    onStatus(step.note || "Running...");
    onLine(step.line ?? -1);
  }

  function mount(toolbarEl) {
    stageEl.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "graph-stage-wrap";
    svg = svgEl("svg", { class: "graph-svg", viewBox: "0 0 820 380" });
    stripEl = document.createElement("div");
    stripEl.className = "traversal-strip";
    wrap.appendChild(svg);
    wrap.appendChild(stripEl);
    stageEl.appendChild(wrap);

    toolbarEl.innerHTML = `
      <div class="control-group">
        <label class="control-label" for="graphAlgoSelect">Algorithm</label>
        <select class="control-select" id="graphAlgoSelect">
          <option value="dijkstra">Dijkstra</option>
          <option value="bfs">BFS</option>
          <option value="dfs">DFS</option>
          <option value="kruskal">Kruskal MST</option>
          <option value="topo">Topological Sort (DAG)</option>
        </select>
      </div>
      <div class="control-group">
        <label class="control-label" for="graphPresetSelect">Graph</label>
        <select class="control-select" id="graphPresetSelect">
          <option value="weighted">Weighted Undirected</option>
          <option value="dag">Directed Acyclic (DAG)</option>
        </select>
      </div>
      <span class="toolbar-spacer"></span>
      <button type="button" class="btn" id="graphResetBtn">Reset Graph</button>
    `;

    const algoSel = toolbarEl.querySelector("#graphAlgoSelect");
    const presetSel = toolbarEl.querySelector("#graphPresetSelect");
    algoSel.value = algo;
    presetSel.value = preset;

    algoSel.addEventListener("change", () => {
      algo = algoSel.value;
      if (algo === "topo" && preset !== "dag") {
        preset = "dag";
        presetSel.value = "dag";
        graph = getPresetGraph(preset);
        startNode = graph.nodes[0].id;
      }
      onAlgoChange(algo);
      prepareSteps();
    });

    presetSel.addEventListener("change", () => {
      preset = presetSel.value;
      graph = getPresetGraph(preset);
      startNode = graph.nodes[0].id;
      prepareSteps();
    });

    toolbarEl.querySelector("#graphResetBtn").addEventListener("click", prepareSteps);

    onAlgoChange(algo);
    prepareSteps();
  }

  return {
    title: "Graph Algorithms",
    legend: [
      { cls: "sw-default", label: "Vertex" },
      { cls: "sw-compare", label: "Active / Considering" },
      { cls: "sw-visited", label: "Visited" },
      { cls: "sw-sorted", label: "Selected / Final" },
      { cls: "sw-swap", label: "Rejected (Cycle)" },
    ],
    mount,
    onStep,
    reset: prepareSteps,
    preparePlay: () => {
      if (!player.hasSteps()) prepareSteps();
    },
    getAlgo: () => algo,
  };
}
