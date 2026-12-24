class BSTNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

export class BinarySearchTree {
  constructor() {
    this.root = null;
  }

  insert(value) {
    const val = Number(value);
    const trace = [];
    if (!Number.isFinite(val)) return { inserted: false, trace };

    if (!this.root) {
      this.root = new BSTNode(val);
      trace.push({ node: val, state: "found", note: `Insert ${val} as root`, line: 1 });
      return { inserted: true, trace };
    }

    let curr = this.root;
    while (curr) {
      trace.push({ node: curr.value, state: "visiting", note: `Compare ${val} with ${curr.value}`, line: 2 });
      if (val === curr.value) {
        trace.push({ node: curr.value, state: "found", note: `${val} already exists in BST`, line: 6 });
        return { inserted: false, trace };
      }
      if (val < curr.value) {
        if (!curr.left) {
          curr.left = new BSTNode(val);
          trace.push({ node: val, state: "found", note: `Insert ${val} as left child of ${curr.value}`, line: 3 });
          return { inserted: true, trace };
        }
        curr = curr.left;
      } else {
        if (!curr.right) {
          curr.right = new BSTNode(val);
          trace.push({ node: val, state: "found", note: `Insert ${val} as right child of ${curr.value}`, line: 5 });
          return { inserted: true, trace };
        }
        curr = curr.right;
      }
    }
    return { inserted: false, trace };
  }

  search(value) {
    const val = Number(value);
    const trace = [];
    let curr = this.root;

    while (curr) {
      trace.push({ node: curr.value, state: "visiting", note: `Check node ${curr.value}`, line: 2 });
      if (val === curr.value) {
        trace.push({ node: curr.value, state: "found", note: `Found ${val}!`, line: 1 });
        return { found: true, trace };
      }
      curr = val < curr.value ? curr.left : curr.right;
    }

    trace.push({ node: null, state: "miss", note: `${val} not found in BST`, line: 1 });
    return { found: false, trace };
  }

  delete(value) {
    const val = Number(value);
    let deleted = false;

    function remove(node, target) {
      if (!node) return null;
      if (target < node.value) {
        node.left = remove(node.left, target);
        return node;
      }
      if (target > node.value) {
        node.right = remove(node.right, target);
        return node;
      }
      deleted = true;
      if (!node.left) return node.right;
      if (!node.right) return node.left;

      let succ = node.right;
      while (succ.left) succ = succ.left;
      node.value = succ.value;
      node.right = remove(node.right, succ.value);
      return node;
    }

    this.root = remove(this.root, val);
    return deleted;
  }

  traverse(order = "inorder") {
    const result = [];
    const dfs = (node) => {
      if (!node) return;
      if (order === "preorder") result.push(node.value);
      dfs(node.left);
      if (order === "inorder") result.push(node.value);
      dfs(node.right);
      if (order === "postorder") result.push(node.value);
    };

    if (order === "levelorder") {
      const queue = this.root ? [this.root] : [];
      while (queue.length > 0) {
        const curr = queue.shift();
        result.push(curr.value);
        if (curr.left) queue.push(curr.left);
        if (curr.right) queue.push(curr.right);
      }
    } else {
      dfs(this.root);
    }
    return result;
  }

  height(node = this.root) {
    if (!node) return 0;
    return 1 + Math.max(this.height(node.left), this.height(node.right));
  }

  size(node = this.root) {
    if (!node) return 0;
    return 1 + this.size(node.left) + this.size(node.right);
  }

  toLayout() {
    const nodes = [];
    const edges = [];
    if (!this.root) return { nodes, edges, width: 820, height: 340 };

    const treeH = this.height();
    const xSpacing = 54;
    const ySpacing = 74;
    let index = 0;

    function assign(node, depth) {
      if (!node) return null;
      const leftPos = assign(node.left, depth + 1);
      const x = 60 + index * xSpacing;
      const y = 52 + depth * ySpacing;
      index += 1;
      const curr = { value: node.value, x, y };
      nodes.push(curr);
      const rightPos = assign(node.right, depth + 1);

      if (leftPos) edges.push({ from: curr, to: leftPos });
      if (rightPos) edges.push({ from: curr, to: rightPos });
      return curr;
    }

    assign(this.root, 0);
    const width = Math.max(820, index * xSpacing + 120);
    const height = Math.max(340, treeH * ySpacing + 90);
    return { nodes, edges, width, height };
  }

  clear() {
    this.root = null;
  }
}
