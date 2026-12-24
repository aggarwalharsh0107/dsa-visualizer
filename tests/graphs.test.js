import test from "node:test";
import assert from "node:assert/strict";
import { GRAPH_ALGORITHMS, getPresetGraph } from "../js/graphs/algorithms.js";

test("Graph BFS and DFS visit all reachable vertices in weighted graph", () => {
  const graph = getPresetGraph("weighted");
  const bfs = GRAPH_ALGORITHMS.bfs(graph, "A");
  const dfs = GRAPH_ALGORITHMS.dfs(graph, "A");

  assert.equal(bfs.order.length, graph.nodes.length);
  assert.equal(dfs.order.length, graph.nodes.length);
  assert.equal(bfs.order[0], "A");
  assert.equal(dfs.order[0], "A");
});

test("Dijkstra computes exact shortest distances from A", () => {
  const graph = getPresetGraph("weighted");
  const res = GRAPH_ALGORITHMS.dijkstra(graph, "A");
  assert.equal(res.distances.A, 0);
  assert.equal(res.distances.B, 4);
  assert.equal(res.distances.C, 3);
  assert.equal(res.distances.D, 7);
  assert.equal(res.distances.F, 9);
  assert.equal(res.distances.E, 10);
  assert.equal(res.distances.G, 13);
});

test("Kruskal MST selects V-1 edges with minimum total weight", () => {
  const graph = getPresetGraph("weighted");
  const res = GRAPH_ALGORITHMS.kruskal(graph);
  assert.equal(res.edgeCount, graph.nodes.length - 1);
  assert.equal(res.totalWeight, 17);
});

test("Topological sort orders every directed edge u before v on DAG", () => {
  const dag = getPresetGraph("dag");
  const res = GRAPH_ALGORITHMS.topo(dag);
  assert.equal(res.isDag, true);
  assert.equal(res.order.length, dag.nodes.length);

  const pos = new Map(res.order.map((id, idx) => [id, idx]));
  for (const e of dag.edges) {
    assert.ok(pos.get(e.u) < pos.get(e.v), `Expected ${e.u} before ${e.v}`);
  }
});
