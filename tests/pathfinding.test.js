import test from "node:test";
import assert from "node:assert/strict";
import { PATHFINDING_ALGORITHMS, generateMazeWalls, keyOf } from "../js/pathfinding/algorithms.js";

const baseGrid = {
  rows: 7,
  cols: 9,
  start: { r: 3, c: 1 },
  end: { r: 3, c: 7 },
  walls: new Set([keyOf(2, 4), keyOf(3, 4), keyOf(4, 4)]),
  weights: new Set(),
};

for (const [name, fn] of Object.entries(PATHFINDING_ALGORITHMS)) {
  test(`${name} finds a valid path around walls`, () => {
    const res = fn(baseGrid);
    assert.ok(res.path.length > 0, `${name} should find a path`);
    assert.equal(res.path[0], keyOf(baseGrid.start.r, baseGrid.start.c));
    assert.equal(res.path[res.path.length - 1], keyOf(baseGrid.end.r, baseGrid.end.c));
    for (const k of res.path) {
      assert.ok(!baseGrid.walls.has(k), `${name} crossed a wall at ${k}`);
    }
  });

  test(`${name} returns empty path when target is completely walled off`, () => {
    const blocked = {
      rows: 5,
      cols: 5,
      start: { r: 2, c: 0 },
      end: { r: 2, c: 4 },
      walls: new Set([keyOf(0, 3), keyOf(1, 3), keyOf(2, 3), keyOf(3, 3), keyOf(4, 3)]),
      weights: new Set(),
    };
    const res = fn(blocked);
    assert.equal(res.path.length, 0);
  });
}

test("Dijkstra and A* find equal optimal cost on weighted grids", () => {
  const weighted = {
    rows: 5,
    cols: 7,
    start: { r: 2, c: 0 },
    end: { r: 2, c: 6 },
    walls: new Set(),
    weights: new Set([keyOf(2, 2), keyOf(2, 3), keyOf(2, 4)]),
  };
  const dRes = PATHFINDING_ALGORITHMS.dijkstra(weighted);
  const aRes = PATHFINDING_ALGORITHMS.astar(weighted);
  assert.equal(dRes.cost, aRes.cost);
  assert.equal(dRes.cost, 8);
});

test("recursive maze generator keeps start and end open", () => {
  const start = { r: 1, c: 1 };
  const end = { r: 11, c: 15 };
  const walls = generateMazeWalls(13, 17, start, end);
  assert.ok(walls.size > 0);
  assert.ok(!walls.has(keyOf(start.r, start.c)));
  assert.ok(!walls.has(keyOf(end.r, end.c)));
});
