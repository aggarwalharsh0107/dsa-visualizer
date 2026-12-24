import { BinarySearchTree } from "./bst.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

export function createTreeView({ stageEl, onMetrics, onStatus, onLine, onAlgoChange, player }) {
  const tree = new BinarySearchTree();
  let svg = null;
  let stripEl = null;
  let lastOrder = "inorder";
  let currentOutput = [];

  function seedSample() {
    tree.clear();
    [50, 30, 70, 20, 40, 60, 80, 15, 35, 65].forEach((v) => tree.insert(v));
  }

  function updateMetrics() {
    onMetrics([
      { label: "Nodes", value: String(tree.size()) },
      { label: "Height", value: String(tree.height()) },
      { label: "Root", value: tree.root ? String(tree.root.value) : "—" },
      { label: "Order", value: lastOrder },
    ]);
  }

  function renderTree({ activeNode = null, foundNode = null, visitedNodes = [] } = {}) {
    if (!svg) return;
    const { nodes, edges, width, height } = tree.toLayout();
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = "";

    const visitedSet = new Set(visitedNodes);

    if (nodes.length === 0) {
      const msg = svgEl("text", {
        x: width / 2,
        y: height / 2,
        fill: "#8b98ae",
        "text-anchor": "middle",
        "font-family": "var(--font-mono)",
        "font-size": 14,
      });
      msg.textContent = "Tree is empty — insert a number or click Sample";
      svg.appendChild(msg);
      return;
    }

    for (const e of edges) {
      const line = svgEl("line", {
        x1: e.from.x,
        y1: e.from.y,
        x2: e.to.x,
        y2: e.to.y,
        class: "tree-edge",
      });
      if (visitedSet.has(e.from.value) && (visitedSet.has(e.to.value) || activeNode === e.to.value || foundNode === e.to.value)) {
        line.classList.add("is-active");
      }
      svg.appendChild(line);
    }

    for (const n of nodes) {
      const g = svgEl("g", { class: "tree-node" });
      if (foundNode === n.value) g.classList.add("is-found");
      else if (activeNode === n.value) g.classList.add("is-visiting");
      else if (visitedSet.has(n.value)) g.classList.add("is-visited");

      g.appendChild(svgEl("circle", { cx: n.x, cy: n.y, r: 21 }));
      const label = svgEl("text", { x: n.x, y: n.y });
      label.textContent = String(n.value);
      g.appendChild(label);
      svg.appendChild(g);
    }
  }

  function renderStrip(values, label = "Traversal") {
    if (!stripEl) return;
    if (!values.length) {
      stripEl.innerHTML = `<span style="color:var(--text-muted)">Run a traversal or insert/search values to see step history.</span>`;
      return;
    }
    stripEl.innerHTML = `<span style="color:var(--text-muted)">${label}:</span>` +
      values.map((v) => `<span class="traversal-chip">${v}</span>`).join("");
  }

  function runTraversal(order) {
    lastOrder = order;
    const seq = tree.traverse(order);
    const steps = seq.map((val, idx) => ({
      activeNode: val,
      foundNode: null,
      visitedNodes: seq.slice(0, idx),
      output: seq.slice(0, idx + 1),
      label: order,
      line: 1,
      note: `${order} visit ${val} (${idx + 1}/${seq.length})`,
    }));
    player.load(steps);
    updateMetrics();
    if (steps.length) {
      player.play();
    } else {
      onStatus("Tree is empty");
    }
  }

  function onStep(step) {
    currentOutput = step.output || [];
    renderTree(step);
    renderStrip(currentOutput, step.label || lastOrder);
    onStatus(step.note || "Running...");
    onLine(step.line ?? -1);
  }

  function buildTraceSteps(trace, label) {
    const visited = [];
    return trace.map((item) => {
      if (item.node !== null && item.state === "visiting") visited.push(item.node);
      return {
        activeNode: item.state === "visiting" ? item.node : null,
        foundNode: item.state === "found" ? item.node : null,
        visitedNodes: visited.slice(),
        output: item.node !== null ? visited.concat(item.state === "found" ? [item.node] : []) : visited.slice(),
        label,
        line: item.line,
        note: item.note,
      };
    });
  }

  function reset() {
    player.clear();
    currentOutput = [];
    renderTree();
    renderStrip([]);
    updateMetrics();
    onStatus("Insert, search, delete, or traverse BST");
    onLine(-1);
  }

  function mount(toolbarEl) {
    if (!tree.root) seedSample();

    stageEl.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "tree-stage-wrap";
    svg = svgEl("svg", { class: "tree-svg", viewBox: "0 0 820 340" });
    stripEl = document.createElement("div");
    stripEl.className = "traversal-strip";
    wrap.appendChild(svg);
    wrap.appendChild(stripEl);
    stageEl.appendChild(wrap);

    toolbarEl.innerHTML = `
      <div class="control-group">
        <label class="control-label" for="bstValueInput">Value</label>
        <input class="control-input control-input-num" id="bstValueInput" type="number" placeholder="42" min="-999" max="999">
      </div>
      <button type="button" class="btn btn-primary" id="bstInsertBtn">Insert</button>
      <button type="button" class="btn" id="bstSearchBtn">Search</button>
      <button type="button" class="btn" id="bstDeleteBtn">Delete</button>
      <div class="control-group">
        <label class="control-label" for="bstOrderSelect">Traverse</label>
        <select class="control-select" id="bstOrderSelect">
          <option value="inorder">Inorder</option>
          <option value="preorder">Preorder</option>
          <option value="postorder">Postorder</option>
          <option value="levelorder">Level Order</option>
        </select>
        <button type="button" class="btn" id="bstTraverseBtn">Run</button>
      </div>
      <span class="toolbar-spacer"></span>
      <button type="button" class="btn" id="bstSampleBtn">Sample</button>
      <button type="button" class="btn" id="bstClearBtn">Clear</button>
    `;

    const input = toolbarEl.querySelector("#bstValueInput");
    const orderSel = toolbarEl.querySelector("#bstOrderSelect");

    const getVal = () => {
      const raw = input.value.trim();
      if (!raw) return null;
      const num = Number(raw);
      return Number.isFinite(num) ? Math.round(num) : null;
    };

    toolbarEl.querySelector("#bstInsertBtn").addEventListener("click", () => {
      const val = getVal();
      if (val === null) {
        onStatus("Enter a valid integer value");
        return;
      }
      const { trace } = tree.insert(val);
      renderTree();
      updateMetrics();
      player.load(buildTraceSteps(trace, "Insert"));
      player.play();
      input.value = "";
      input.focus();
    });

    toolbarEl.querySelector("#bstSearchBtn").addEventListener("click", () => {
      const val = getVal();
      if (val === null) {
        onStatus("Enter a value to search");
        return;
      }
      const { trace } = tree.search(val);
      player.load(buildTraceSteps(trace, "Search"));
      player.play();
    });

    toolbarEl.querySelector("#bstDeleteBtn").addEventListener("click", () => {
      const val = getVal();
      if (val === null) {
        onStatus("Enter a value to delete");
        return;
      }
      const deleted = tree.delete(val);
      renderTree();
      updateMetrics();
      onStatus(deleted ? `Deleted ${val}` : `${val} not found`);
      input.value = "";
    });

    toolbarEl.querySelector("#bstTraverseBtn").addEventListener("click", () => {
      runTraversal(orderSel.value);
    });

    toolbarEl.querySelector("#bstSampleBtn").addEventListener("click", () => {
      seedSample();
      reset();
      onStatus("Loaded sample BST (10 nodes)");
    });

    toolbarEl.querySelector("#bstClearBtn").addEventListener("click", () => {
      tree.clear();
      reset();
    });

    onAlgoChange("bst");
    reset();
  }

  return {
    title: "Binary Search Tree",
    legend: [
      { cls: "sw-default", label: "Node" },
      { cls: "sw-compare", label: "Visiting" },
      { cls: "sw-sorted", label: "Found / Inserted" },
      { cls: "sw-visited", label: "Visited Path" },
    ],
    mount,
    onStep,
    reset,
    preparePlay: () => {
      if (!player.hasSteps()) {
        runTraversal(lastOrder);
      }
    },
    getAlgo: () => "bst",
  };
}
