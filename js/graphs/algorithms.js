export function getPresetGraph(name = "weighted") {
  if (name === "dag") {
    return {
      directed: true,
      nodes: [
        { id: "A", x: 110, y: 120 },
        { id: "B", x: 110, y: 260 },
        { id: "C", x: 290, y: 90 },
        { id: "D", x: 290, y: 210 },
        { id: "E", x: 480, y: 140 },
        { id: "F", x: 480, y: 270 },
        { id: "G", x: 660, y: 190 },
      ],
      edges: [
        { u: "A", v: "C", w: 2 },
        { u: "A", v: "D", w: 4 },
        { u: "B", v: "D", w: 1 },
        { u: "C", v: "E", w: 3 },
        { u: "D", v: "E", w: 2 },
        { u: "D", v: "F", w: 5 },
        { u: "E", v: "G", w: 2 },
        { u: "F", v: "G", w: 1 },
      ],
    };
  }

  return {
    directed: false,
    nodes: [
      { id: "A", x: 115, y: 190 },
      { id: "B", x: 255, y: 80 },
      { id: "C", x: 255, y: 300 },
      { id: "D", x: 420, y: 190 },
      { id: "E", x: 565, y: 80 },
      { id: "F", x: 565, y: 300 },
      { id: "G", x: 705, y: 190 },
    ],
    edges: [
      { u: "A", v: "B", w: 4 },
      { u: "A", v: "C", w: 3 },
      { u: "B", v: "C", w: 2 },
      { u: "B", v: "D", w: 5 },
      { u: "B", v: "E", w: 6 },
      { u: "C", v: "D", w: 4 },
      { u: "C", v: "F", w: 7 },
      { u: "D", v: "E", w: 3 },
      { u: "D", v: "F", w: 2 },
      { u: "E", v: "G", w: 3 },
      { u: "F", v: "G", w: 5 },
    ],
  };
}

function edgeKey(u, v, directed) {
  if (directed) return `${u}->${v}`;
  return [u, v].sort().join("--");
}

function buildAdjacency(graph) {
  const adj = new Map();
  graph.nodes.forEach((n) => adj.set(n.id, []));
  graph.edges.forEach((e) => {
    adj.get(e.u)?.push({ to: e.v, w: e.w });
    if (!graph.directed) {
      adj.get(e.v)?.push({ to: e.u, w: e.w });
    }
  });
  adj.forEach((list) => list.sort((a, b) => a.to.localeCompare(b.to)));
  return adj;
}

export function graphBFSSteps(graph, startId) {
  const adj = buildAdjacency(graph);
  const visited = new Set([startId]);
  const order = [];
  const queue = [startId];
  const selectedEdges = new Set();
  const steps = [];

  while (queue.length > 0) {
    const u = queue.shift();
    order.push(u);
    steps.push({
      activeNode: u,
      visitedNodes: order.slice(),
      finalNodes: [],
      selectedEdges: Array.from(selectedEdges),
      consideringEdge: null,
      rejectedEdges: [],
      summary: order.join(" → "),
      line: 2,
      note: `Visit node ${u}`,
    });

    for (const { to: v } of adj.get(u) || []) {
      if (!visited.has(v)) {
        visited.add(v);
        selectedEdges.add(edgeKey(u, v, graph.directed));
        queue.push(v);
        steps.push({
          activeNode: u,
          visitedNodes: order.slice(),
          finalNodes: [],
          selectedEdges: Array.from(selectedEdges),
          consideringEdge: edgeKey(u, v, graph.directed),
          rejectedEdges: [],
          summary: order.join(" → "),
          line: 4,
          note: `Discover ${v} from ${u}`,
        });
      }
    }
  }

  steps.push({
    activeNode: null,
    visitedNodes: order.slice(),
    finalNodes: order.slice(),
    selectedEdges: Array.from(selectedEdges),
    consideringEdge: null,
    rejectedEdges: [],
    summary: order.join(" → "),
    line: 4,
    note: `BFS complete: ${order.join(" → ")}`,
  });
  return { steps, order };
}

export function graphDFSSteps(graph, startId) {
  const adj = buildAdjacency(graph);
  const visited = new Set();
  const order = [];
  const selectedEdges = new Set();
  const steps = [];

  function dfs(u) {
    visited.add(u);
    order.push(u);
    steps.push({
      activeNode: u,
      visitedNodes: order.slice(),
      finalNodes: [],
      selectedEdges: Array.from(selectedEdges),
      consideringEdge: null,
      rejectedEdges: [],
      summary: order.join(" → "),
      line: 1,
      note: `Visit node ${u}`,
    });

    for (const { to: v } of adj.get(u) || []) {
      if (!visited.has(v)) {
        selectedEdges.add(edgeKey(u, v, graph.directed));
        dfs(v);
      }
    }
  }

  dfs(startId);
  steps.push({
    activeNode: null,
    visitedNodes: order.slice(),
    finalNodes: order.slice(),
    selectedEdges: Array.from(selectedEdges),
    consideringEdge: null,
    rejectedEdges: [],
    summary: order.join(" → "),
    line: 4,
    note: `DFS complete: ${order.join(" → ")}`,
  });
  return { steps, order };
}

export function graphDijkstraSteps(graph, startId) {
  const adj = buildAdjacency(graph);
  const dist = new Map();
  const parentEdge = new Map();
  const settled = new Set();
  const steps = [];

  graph.nodes.forEach((n) => dist.set(n.id, n.id === startId ? 0 : Infinity));

  while (settled.size < graph.nodes.length) {
    let u = null;
    let best = Infinity;
    dist.forEach((d, id) => {
      if (!settled.has(id) && d < best) {
        best = d;
        u = id;
      }
    });
    if (u === null) break;
    settled.add(u);

    steps.push({
      activeNode: u,
      visitedNodes: Array.from(settled),
      finalNodes: [],
      selectedEdges: Array.from(parentEdge.values()),
      consideringEdge: null,
      rejectedEdges: [],
      summary: formatDistances(dist),
      line: 2,
      note: `Settle ${u} with distance ${best}`,
    });

    for (const { to: v, w } of adj.get(u) || []) {
      if (settled.has(v)) continue;
      const alt = best + w;
      const ek = edgeKey(u, v, graph.directed);
      if (alt < dist.get(v)) {
        dist.set(v, alt);
        parentEdge.set(v, ek);
        steps.push({
          activeNode: u,
          visitedNodes: Array.from(settled),
          finalNodes: [],
          selectedEdges: Array.from(parentEdge.values()),
          consideringEdge: ek,
          rejectedEdges: [],
          summary: formatDistances(dist),
          line: 4,
          note: `Relax ${u} → ${v}: new dist ${alt}`,
        });
      }
    }
  }

  steps.push({
    activeNode: null,
    visitedNodes: Array.from(settled),
    finalNodes: Array.from(settled),
    selectedEdges: Array.from(parentEdge.values()),
    consideringEdge: null,
    rejectedEdges: [],
    summary: formatDistances(dist),
    line: 4,
    note: "Shortest distances computed",
  });

  return { steps, distances: Object.fromEntries(dist) };
}

function formatDistances(dist) {
  return Array.from(dist.entries())
    .map(([id, d]) => `${id}:${d === Infinity ? "∞" : d}`)
    .join("  ");
}

export function kruskalMSTSteps(graph) {
  const parent = new Map();
  graph.nodes.forEach((n) => parent.set(n.id, n.id));
  const find = (x) => (parent.get(x) === x ? x : parent.set(x, find(parent.get(x))).get(x));
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return false;
    parent.set(rb, ra);
    return true;
  };

  const edges = graph.edges.slice().sort((a, b) => a.w - b.w);
  const selectedEdges = [];
  const rejectedEdges = [];
  const steps = [];
  let totalWeight = 0;

  for (const e of edges) {
    const ek = edgeKey(e.u, e.v, false);
    steps.push({
      activeNode: null,
      visitedNodes: [],
      finalNodes: [],
      selectedEdges: selectedEdges.slice(),
      consideringEdge: ek,
      rejectedEdges: rejectedEdges.slice(),
      summary: `MST weight: ${totalWeight}`,
      line: 1,
      note: `Consider edge ${e.u}—${e.v} (weight ${e.w})`,
    });

    if (union(e.u, e.v)) {
      selectedEdges.push(ek);
      totalWeight += e.w;
      steps.push({
        activeNode: null,
        visitedNodes: [],
        finalNodes: [],
        selectedEdges: selectedEdges.slice(),
        consideringEdge: null,
        rejectedEdges: rejectedEdges.slice(),
        summary: `MST weight: ${totalWeight}`,
        line: 4,
        note: `Accept ${e.u}—${e.v} (total ${totalWeight})`,
      });
    } else {
      rejectedEdges.push(ek);
      steps.push({
        activeNode: null,
        visitedNodes: [],
        finalNodes: [],
        selectedEdges: selectedEdges.slice(),
        consideringEdge: null,
        rejectedEdges: rejectedEdges.slice(),
        summary: `MST weight: ${totalWeight}`,
        line: 2,
        note: `Reject ${e.u}—${e.v} (forms a cycle)`,
      });
    }
  }

  steps.push({
    activeNode: null,
    visitedNodes: [],
    finalNodes: graph.nodes.map((n) => n.id),
    selectedEdges: selectedEdges.slice(),
    consideringEdge: null,
    rejectedEdges: rejectedEdges.slice(),
    summary: `MST weight: ${totalWeight}`,
    line: 4,
    note: `Kruskal complete — total MST weight ${totalWeight}`,
  });

  return { steps, totalWeight, edgeCount: selectedEdges.length };
}

export function topologicalSortSteps(graph) {
  const adj = new Map();
  const indeg = new Map();
  graph.nodes.forEach((n) => {
    adj.set(n.id, []);
    indeg.set(n.id, 0);
  });
  graph.edges.forEach((e) => {
    adj.get(e.u)?.push(e.v);
    indeg.set(e.v, (indeg.get(e.v) || 0) + 1);
  });

  const queue = [];
  indeg.forEach((d, id) => {
    if (d === 0) queue.push(id);
  });
  queue.sort();

  const order = [];
  const selectedEdges = [];
  const steps = [];

  while (queue.length > 0) {
    const u = queue.shift();
    order.push(u);
    steps.push({
      activeNode: u,
      visitedNodes: order.slice(),
      finalNodes: [],
      selectedEdges: selectedEdges.slice(),
      consideringEdge: null,
      rejectedEdges: [],
      summary: order.join(" → "),
      line: 3,
      note: `Emit ${u} (in-degree 0)`,
    });

    for (const v of adj.get(u) || []) {
      selectedEdges.push(edgeKey(u, v, true));
      indeg.set(v, indeg.get(v) - 1);
      if (indeg.get(v) === 0) {
        queue.push(v);
        queue.sort();
      }
    }
  }

  const isDag = order.length === graph.nodes.length;
  steps.push({
    activeNode: null,
    visitedNodes: order.slice(),
    finalNodes: isDag ? order.slice() : [],
    selectedEdges: selectedEdges.slice(),
    consideringEdge: null,
    rejectedEdges: [],
    summary: isDag ? order.join(" → ") : "Cycle detected!",
    line: 4,
    note: isDag ? `Topological order: ${order.join(" → ")}` : "Graph contains a cycle — not a DAG",
  });

  return { steps, order, isDag };
}

export const GRAPH_ALGORITHMS = {
  bfs: (graph, startId) => graphBFSSteps(graph, startId),
  dfs: (graph, startId) => graphDFSSteps(graph, startId),
  dijkstra: (graph, startId) => graphDijkstraSteps(graph, startId),
  kruskal: (graph) => kruskalMSTSteps(graph),
  topo: (graph) => topologicalSortSteps(graph),
};

export { edgeKey };
