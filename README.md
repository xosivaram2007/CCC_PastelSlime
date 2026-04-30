# 🌸 Pastel Slime World: Algorithmic Simulation

![Aesthetics](https://img.shields.io/badge/Aesthetics-Pastel%20Theme-ffb4a2?style=for-the-badge)
![Algorithms](https://img.shields.io/badge/Algorithms-Dijkstra%20%26%20DP-a8dadc?style=for-the-badge)
![Data Structure](https://img.shields.io/badge/Data%20Structure-Min--Heap-457b9d?style=for-the-badge)

A premium, interactive real-time world simulation built with a focus on **Data Structures and Algorithms**. Navigate a beautiful pastel grid, build complex obstacle courses, and solve optimization problems with your friendly slime companion.

---

## ✨ Features

- **🎨 Premium Aesthetics**: A soft, "glassmorphism" UI featuring curated pastel palettes, backdrop blurs, and smooth micro-animations.
- **🧱 Interactive Sandbox**: Draw and erase obstacles (walls) in real-time. The world reacts dynamically to your changes.
- **🐌 Intelligent Agent**: A real-time "slime" character that uses advanced pathfinding to navigate the environment.
- **📊 Algorithmic Visualization**: 
  - **Dijkstra's Algorithm**: Real-time pathfinding across a grid.
  - **Maze Generation**: Using **Kruskal's Algorithm** with DSU.
  - **Grid DP**: Solving the classic "Maximum Resource Path" problem.
  - **Knapsack DP**: Solving the "0/1 Knapsack" optimization challenge.
- **🏗️ Custom Data Structures**: 
  - **Min-Heap Priority Queue** for pathfinding.
  - **Disjoint Set Union (DSU)** for maze generation.

---

## 🧠 Core Concepts & Algorithms

### 1. Dijkstra's Algorithm (Pathfinding)
The slime navigates using **Dijkstra's Algorithm**. Unlike simpler searches, Dijkstra's ensures the shortest possible path by exploring nodes in order of their cumulative distance from the start.
- **Complexity**: $O((V + E) \log V)$ using our Priority Queue.
- **Behavior**: It explores layer-by-layer, efficiently bypassing any walls you draw.

### 2. Maximum Resource Path (Dynamic Programming)
When entering the "Resource Cavern", the world transforms into a grid of gems. The slime uses **Dynamic Programming** to find the path from Top-Left to Bottom-Right that maximizes the total value collected.
- **Constraint**: The slime can only move **Right** and **Down**.
- **DP Relation**: 
  $$dp[i][j] = grid[i][j] + \max(dp[i-1][j], dp[i][j-1])$$
- **Complexity**: $O(N \times M)$, ensuring instant results even on larger grids.

### 3. Maze Generation (Kruskal's Algorithm)
The "Generate Maze" feature uses **Kruskal's Algorithm** paired with a **Disjoint Set Union (DSU)** data structure. It randomly removes walls between cells while ensuring no cycles are formed, creating a perfect maze.
- **Complexity**: $O(E \alpha(V))$ where $\alpha$ is the inverse Ackermann function.

### 4. Bag Optimization (0/1 Knapsack DP)
In the "Knapsack Challenge", the slime uses **Dynamic Programming** to find the most valuable subset of gems to carry in its bag without exceeding a weight limit.
- **DP Relation**: 
  $$dp[i][w] = \max(value_i + dp[i-1][w-weight_i], dp[i-1][w])$$
- **Complexity**: $O(n \times W)$ where $n$ is the number of items and $W$ is the capacity.

### 5. Custom Data Structures
- **Min-Heap**: Optimizes the priority queue for Dijkstra's algorithm.
- **Disjoint Set Union (DSU)**: Enables efficient merging and set-membership checks for Kruskal's algorithm.

---

## 📂 Project Structure

```text
├── index.html          # Main UI and layout
├── styles.css          # Pastel design system
├── app.js              # Game loop and orchestration
├── algorithms.js       # Dijkstra, DP, and Kruskal logic
├── priority-queue.js   # Min-Heap implementation
└── dsu.js              # Disjoint Set Union implementation
```

---

## 🚀 Getting Started

1. **Clone/Download** the repository.
2. **Open `index.html`** using a local server.
   > [!IMPORTANT]
   > Because this project uses JavaScript Modules, it **cannot** be opened directly as a file (`file://`). You must serve it via HTTP.
   > - If you use VS Code, install the **Live Server** extension and click 'Go Live'.
   > - Or run `npx http-server` in the project folder.
3. **Interact**:
   - 🏗️ **Draw Walls**: Click and drag to create obstacles.
   - 📍 **Move Slime**: Switch to 'Move Slime' mode and click a destination.
   - 💎 **Resource Cavern**: Click 'Resource Cavern (DP)' to see the optimization algorithm in action.

---

## 🛠️ Tech Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5 Canvas.
- **Styling**: CSS3 with modern features (CSS Variables, Glassmorphism, Animations).
- **Icons/Fonts**: Google Fonts (Outfit).

---
*Created with ❤️ for the love of algorithms and pastel colors.*
