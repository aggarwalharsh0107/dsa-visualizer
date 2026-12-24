const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

const keyOf = (r, c) => `${r},${c}`;

function parseKey(key) {
  const [r, c] = key.split(",").map(Number);
  return [r, c];
}

function manhattan(a, b) {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

function getNeighbors(r, c, rows, cols, walls) {
  const out = [];
  for (const [dr, dc] of DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      const k = keyOf(nr, nc);
      if (!walls.has(k)) out.push([nr, nc, k]);
    }
  }
  return out;
}

function reconstructPath(parent, startKey, endKey) {
  const path = [];
  let curr = endKey;
  while (curr && curr !== startKey) {
    path.push(curr);
    curr = parent.get(curr);
  }
  if (curr === startKey) {
    path.push(startKey);
    path.reverse();
    return path;
  }
  return [];
}

function runPathfinding(algo, { rows, cols, start, end, walls, weights = new Set() }) {
  const startKey = keyOf(start.r, start.c);
  const endKey = keyOf(end.r, end.c);
  const visitedOrder = [];
  const visited = new Set();
  const parent = new Map();
  const steps = [];

  if (algo === "bfs") {
    const queue = [startKey];
    visited.add(startKey);

    while (queue.length > 0) {
      const curr = queue.shift();
      visitedOrder.push(curr);
      steps.push({
        visited: visitedOrder.slice(),
        frontier: queue.slice(),
        path: [],
        cost: 0,
        line: 2,
        note: `Visit (${curr})`,
      });

      if (curr === endKey) break;
      const [r, c] = parseKey(curr);
      for (const [, , nk] of getNeighbors(r, c, rows, cols, walls)) {
        if (!visited.has(nk)) {
          visited.add(nk);
          parent.set(nk, curr);
          queue.push(nk);
        }
      }
    }
  } else if (algo === "dfs") {
    const stack = [startKey];

    while (stack.length > 0) {
      const curr = stack.pop();
      if (visited.has(curr)) continue;
      visited.add(curr);
      visitedOrder.push(curr);
      steps.push({
        visited: visitedOrder.slice(),
        frontier: stack.slice(),
        path: [],
        cost: 0,
        line: 4,
        note: `Explore (${curr})`,
      });

      if (curr === endKey) break;
      const [r, c] = parseKey(curr);
      for (const [, , nk] of getNeighbors(r, c, rows, cols, walls).reverse()) {
        if (!visited.has(nk)) {
          if (!parent.has(nk)) parent.set(nk, curr);
          stack.push(nk);
        }
      }
    }
  } else {
    const gScore = new Map([[startKey, 0]]);
    const open = [{ key: startKey, score: algo === "dijkstra" ? 0 : manhattan(start, end) }];

    while (open.length > 0) {
      open.sort((a, b) => a.score - b.score);
      const { key: curr } = open.shift();
      if (visited.has(curr)) continue;
      visited.add(curr);
      visitedOrder.push(curr);
      steps.push({
        visited: visitedOrder.slice(),
        frontier: open.map((item) => item.key),
        path: [],
        cost: gScore.get(curr) || 0,
        line: 2,
        note: `Expand (${curr}) — cost ${gScore.get(curr) || 0}`,
      });

      if (curr === endKey) break;
      const [r, c] = parseKey(curr);
      for (const [nr, nc, nk] of getNeighbors(r, c, rows, cols, walls)) {
        if (visited.has(nk)) continue;
        const stepWeight = weights.has(nk) ? 5 : 1;
        const tentativeG = (gScore.get(curr) ?? Infinity) + stepWeight;
        const h = manhattan({ r: nr, c: nc }, end);

        if (algo === "greedy") {
          if (!parent.has(nk)) {
            parent.set(nk, curr);
            gScore.set(nk, tentativeG);
            open.push({ key: nk, score: h });
          }
        } else if (tentativeG < (gScore.get(nk) ?? Infinity)) {
          parent.set(nk, curr);
          gScore.set(nk, tentativeG);
          const f = algo === "astar" ? tentativeG + h : tentativeG;
          open.push({ key: nk, score: f });
        }
      }
    }
  }

  const path = visited.has(endKey) ? reconstructPath(parent, startKey, endKey) : [];
  let totalCost = 0;
  for (let i = 1; i < path.length; i++) {
    totalCost += weights.has(path[i]) ? 5 : 1;
  }

  if (path.length > 0) {
    for (let i = 1; i <= path.length; i++) {
      steps.push({
        visited: visitedOrder.slice(),
        frontier: [],
        path: path.slice(0, i),
        cost: totalCost,
        line: 3,
        note: i === path.length ? `Path found! Length ${path.length - 1}, cost ${totalCost}` : "Tracing shortest path...",
      });
    }
  } else {
    steps.push({
      visited: visitedOrder.slice(),
      frontier: [],
      path: [],
      cost: 0,
      line: 1,
      note: "No path found — target is unreachable",
    });
  }

  return { steps, path, visited: visitedOrder, cost: totalCost };
}

export function generateMazeWalls(rows, cols, start, end) {
  const walls = new Set();
  const protectedKeys = new Set([keyOf(start.r, start.c), keyOf(end.r, end.c)]);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 || c === 0 || r === rows - 1 || c === cols - 1) {
        const k = keyOf(r, c);
        if (!protectedKeys.has(k)) walls.add(k);
      }
    }
  }

  function divide(rStart, rEnd, cStart, cEnd) {
    const height = rEnd - rStart;
    const width = cEnd - cStart;
    if (height < 3 || width < 3) return;

    const horizontal = height > width ? true : width > height ? false : Math.random() > 0.5;
    if (horizontal) {
      const possibleRows = [];
      for (let r = rStart + 2; r <= rEnd - 2; r += 2) possibleRows.push(r);
      if (!possibleRows.length) return;
      const wallRow = possibleRows[Math.floor(Math.random() * possibleRows.length)];
      const passageCandidates = [];
      for (let c = cStart + 1; c <= cEnd - 1; c += 2) passageCandidates.push(c);
      const passageCol = passageCandidates[Math.floor(Math.random() * passageCandidates.length)];

      for (let c = cStart + 1; c < cEnd; c++) {
        if (c === passageCol) continue;
        const k = keyOf(wallRow, c);
        if (!protectedKeys.has(k)) walls.add(k);
      }
      divide(rStart, wallRow, cStart, cEnd);
      divide(wallRow, rEnd, cStart, cEnd);
    } else {
      const possibleCols = [];
      for (let c = cStart + 2; c <= cEnd - 2; c += 2) possibleCols.push(c);
      if (!possibleCols.length) return;
      const wallCol = possibleCols[Math.floor(Math.random() * possibleCols.length)];
      const passageCandidates = [];
      for (let r = rStart + 1; r <= rEnd - 1; r += 2) passageCandidates.push(r);
      const passageRow = passageCandidates[Math.floor(Math.random() * passageCandidates.length)];

      for (let r = rStart + 1; r < rEnd; r++) {
        if (r === passageRow) continue;
        const k = keyOf(r, wallCol);
        if (!protectedKeys.has(k)) walls.add(k);
      }
      divide(rStart, rEnd, cStart, wallCol);
      divide(rStart, rEnd, wallCol, cEnd);
    }
  }

  divide(0, rows - 1, 0, cols - 1);
  return walls;
}

export const PATHFINDING_ALGORITHMS = {
  bfs: (config) => runPathfinding("bfs", config),
  dfs: (config) => runPathfinding("dfs", config),
  dijkstra: (config) => runPathfinding("dijkstra", config),
  astar: (config) => runPathfinding("astar", config),
  greedy: (config) => runPathfinding("greedy", config),
};

export { keyOf };
