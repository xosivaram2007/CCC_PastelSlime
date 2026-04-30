import PriorityQueue from './priority-queue.js';
import DisjointSet from './dsu.js';

/**
 * Dijkstra's Algorithm for grid navigation.
 * @param {Array} grid - 2D grid of nodes
 * @param {Object} start - {x, y} start coordinates
 * @param {Object} end - {x, y} end coordinates
 * @param {Set} obstacles - Set of stringified coordinates "x,y"
 */
export function dijkstra(grid, start, end, obstacles, rows, cols) {
    const pq = new PriorityQueue();
    const cameFrom = new Map();
    const distances = new Map();

    const startKey = `${start.x},${start.y}`;
    distances.set(startKey, 0);
    pq.push(start, 0);

    while (!pq.isEmpty()) {
        const { element: current } = pq.pop();
        const currentKey = `${current.x},${current.y}`;

        if (current.x === end.x && current.y === end.y) {
            return reconstructPath(cameFrom, current);
        }

        const neighbors = getNeighbors(current, rows, cols);
        for (const neighbor of neighbors) {
            const neighborKey = `${neighbor.x},${neighbor.y}`;
            if (obstacles.has(neighborKey)) continue;

            const newDist = distances.get(currentKey) + 1;

            if (!distances.has(neighborKey) || newDist < distances.get(neighborKey)) {
                cameFrom.set(neighborKey, current);
                distances.set(neighborKey, newDist);
                pq.push(neighbor, newDist);
            }
        }
    }
    return null;
}

function getNeighbors(node, rows, cols) {
    const neighbors = [];
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dx, dy] of dirs) {
        const nx = node.x + dx;
        const ny = node.y + dy;
        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
            neighbors.push({ x: nx, y: ny });
        }
    }
    return neighbors;
}

function reconstructPath(cameFrom, current) {
    const path = [];
    let curr = current;
    while (curr) {
        path.push(curr);
        curr = cameFrom.get(`${curr.x},${curr.y}`);
    }
    return path.reverse();
}

/**
 * Dynamic Programming: Maximum Resource Path
 * Calculates the path from top-left to bottom-right that collects maximum resources.
 * Only allowed to move Right and Down.
 * @param {Array} resourceGrid - 2D grid of values
 */
export function solveMaxResourceDP(resourceGrid) {
    const rows = resourceGrid.length;
    const cols = resourceGrid[0].length;
    const dp = Array.from({ length: rows }, () => Array(cols).fill(0));
    
    // Base case
    dp[0][0] = resourceGrid[0][0];

    // Initialize first row
    for (let j = 1; j < cols; j++) {
        dp[0][j] = dp[0][j - 1] + resourceGrid[0][j];
    }

    // Initialize first column
    for (let i = 1; i < rows; i++) {
        dp[i][0] = dp[i - 1][0] + resourceGrid[i][0];
    }

    // Fill DP table
    for (let i = 1; i < rows; i++) {
        for (let j = 1; j < cols; j++) {
            dp[i][j] = resourceGrid[i][j] + Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }

    // Backtrack to find path
    const path = [];
    let r = rows - 1;
    let c = cols - 1;
    while (r > 0 || c > 0) {
        path.push({ x: c, y: r });
        if (r === 0) c--;
        else if (c === 0) r--;
        else {
            if (dp[r - 1][c] > dp[r][c - 1]) r--;
            else c--;
        }
    }
    path.push({ x: 0, y: 0 });
    return { dpTable: dp, path: path.reverse() };
}

/**
 * Kruskal's Maze Generation Algorithm.
 * Generates a perfect maze using a Minimum Spanning Tree.
 */
export function generateMaze(rows, cols) {
    const dsu = new DisjointSet(rows * cols);
    const edges = [];
    const walls = new Set();

    // Create all possible internal edges
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (c < cols - 1) edges.push([[c, r], [c + 1, r]]);
            if (r < rows - 1) edges.push([[c, r], [c, r + 1]]);
            walls.add(`${c},${r}`);
        }
    }

    // Shuffle edges randomly
    for (let i = edges.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [edges[i], edges[j]] = [edges[j], edges[i]];
    }

    const mazePath = new Set();
    for (const [[x1, y1], [x2, y2]] of edges) {
        const u = y1 * cols + x1;
        const v = y2 * cols + x2;
        if (dsu.union(u, v)) {
            mazePath.add(`${x1},${y1}`);
            mazePath.add(`${x2},${y2}`);
            // In a grid maze, we also need to "break" the wall between them
            // This is simplified for our cell-based grid
        }
    }

    // Return a set of obstacles (everything NOT in the MST)
    // Actually, for a cell-based maze, we'll use a different approach:
    // Every second cell is a wall, and we remove walls to connect paths.
    return createGridMaze(rows, cols);
}

function createGridMaze(rows, cols) {
    const obstacles = new Set();
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (r % 2 === 1 || c % 2 === 1) obstacles.add(`${c},${r}`);
        }
    }

    const dsu = new DisjointSet(rows * cols);
    const edges = [];
    for (let r = 0; r < rows; r += 2) {
        for (let c = 0; c < cols; c += 2) {
            if (c + 2 < cols) edges.push([[c, r], [c + 2, r], [c + 1, r]]);
            if (r + 2 < rows) edges.push([[c, r], [c, r + 2], [c, r + 1]]);
        }
    }

    for (let i = edges.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [edges[i], edges[j]] = [edges[j], edges[i]];
    }

    for (const [[x1, y1], [x2, y2], [wx, wy]] of edges) {
        if (dsu.union(y1 * cols + x1, y2 * cols + x2)) {
            obstacles.delete(`${wx},${wy}`);
        }
    }
    return obstacles;
}

/**
 * 0/1 Knapsack Dynamic Programming.
 * Maximizes value within a weight capacity.
 */
export function solveKnapsackDP(items, capacity) {
    const n = items.length;
    const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));

    for (let i = 1; i <= n; i++) {
        const { weight, value } = items[i - 1];
        for (let w = 0; w <= capacity; w++) {
            if (weight <= w) {
                dp[i][w] = Math.max(value + dp[i - 1][w - weight], dp[i - 1][w]);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }

    const selected = [];
    let w = capacity;
    for (let i = n; i > 0; i--) {
        if (dp[i][w] !== dp[i - 1][w]) {
            selected.push(items[i - 1]);
            w -= items[i - 1].weight;
        }
    }

    return { maxValue: dp[n][capacity], selected };
}
