import test from "node:test";
import assert from "node:assert/strict";
import { BinarySearchTree } from "../js/trees/bst.js";

test("BST insert, search, traversals, height, and size work correctly", () => {
  const bst = new BinarySearchTree();
  [50, 30, 70, 20, 40, 60, 80].forEach((v) => bst.insert(v));

  assert.equal(bst.size(), 7);
  assert.equal(bst.height(), 3);
  assert.deepEqual(bst.traverse("inorder"), [20, 30, 40, 50, 60, 70, 80]);
  assert.deepEqual(bst.traverse("preorder"), [50, 30, 20, 40, 70, 60, 80]);
  assert.deepEqual(bst.traverse("postorder"), [20, 40, 30, 60, 80, 70, 50]);
  assert.deepEqual(bst.traverse("levelorder"), [50, 30, 70, 20, 40, 60, 80]);

  assert.equal(bst.search(40).found, true);
  assert.equal(bst.search(99).found, false);
  assert.equal(bst.insert(40).inserted, false);
});

test("BST delete handles leaf, single-child, and two-child nodes", () => {
  const bst = new BinarySearchTree();
  [50, 30, 70, 20, 40, 60, 80].forEach((v) => bst.insert(v));

  assert.equal(bst.delete(20), true);
  assert.equal(bst.delete(30), true);
  assert.equal(bst.delete(50), true);
  assert.equal(bst.delete(999), false);
  assert.deepEqual(bst.traverse("inorder"), [40, 60, 70, 80]);
});
