import test from "node:test";
import assert from "node:assert/strict";
import { SORTING_ALGORITHMS } from "../js/sorting/algorithms.js";

const datasets = [
  [],
  [5],
  [2, 1],
  [9, 1, 5, 3, 7, 2, 8, 4, 6],
  [1, 2, 3, 4, 5],
  [5, 4, 3, 2, 1],
  [4, 2, 4, 1, 2, 1, 4],
];

for (const [name, fn] of Object.entries(SORTING_ALGORITHMS)) {
  test(`${name} sort correctly orders all test datasets`, () => {
    for (const input of datasets) {
      if (input.length === 0) continue;
      const steps = fn(input);
      assert.ok(steps.length > 0, `${name} should emit at least one step`);
      const finalArray = steps[steps.length - 1].array;
      const expected = input.slice().sort((a, b) => a - b);
      assert.deepEqual(finalArray, expected, `${name} failed for [${input.join(", ")}]`);
    }
  });

  test(`${name} sort does not mutate original input array`, () => {
    const input = [8, 3, 6, 1, 9, 2];
    const copy = input.slice();
    fn(input);
    assert.deepEqual(input, copy);
  });
}
