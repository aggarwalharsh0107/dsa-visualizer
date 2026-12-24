# DSA Visualizer

An interactive, zero-dependency **Data Structures & Algorithms Visualizer** built with vanilla **HTML5**, **CSS3**, and **ES Modules**.

## Features

- **Sorting Algorithms** — Bubble, Selection, Insertion, Merge, Quick, and Heap Sort with Random, Nearly Sorted, Reversed, and Few-Unique input presets, array size slider, and optional Web Audio API chimes.
- **Pathfinding Grid** — BFS, DFS, Dijkstra, A\*, and Greedy Best-First Search on an interactive grid with draggable Start/Target nodes, drawable walls and weighted cells (cost 5), and a recursive-division maze generator.
- **Binary Search Tree (BST)** — Interactive Insert, Search, Delete, sample seeding, animated SVG layout, and Inorder / Preorder / Postorder / Level-Order traversals.
- **Graph Algorithms** — Weighted undirected and DAG presets with interactive source selection, BFS, DFS, Dijkstra Shortest Path, Kruskal's MST (Union-Find), and Topological Sort (Kahn's algorithm).
- **Learning Studio Controls** — Play / Pause / Step Forward / Step Backward / Reset, dynamic speed slider, live metrics, time & space complexity table, synchronized pseudocode highlighter, keyboard shortcuts (`Space`, `←`, `→`, `R`), and persistent Dark / Light themes.

## Project Structure

```text
dsa-visualizer/
├── index.html
├── package.json
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── layout.css
│   ├── controls.css
│   ├── sorting.css
│   ├── pathfinding.css
│   ├── trees.css
│   ├── graphs.css
│   ├── panels.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── state.js
│   ├── info.js
│   ├── sorting/
│   ├── pathfinding/
│   ├── trees/
│   └── graphs/
└── tests/
    ├── sorting.test.js
    ├── pathfinding.test.js
    ├── bst.test.js
    └── graphs.test.js
```

## Run Locally

Because the app uses native ES Modules, serve it with any local HTTP server:

```bash
# Using Python
python -m http.server 8081

# Or using Node.js
npx serve .
```

Then open `http://localhost:8081` in your browser.

## Run Tests & Syntax Checks

Requires Node.js 20+:

```bash
npm run check
npm test
```

## License

[MIT](LICENSE) © 2026 Harsh Aggarwal
