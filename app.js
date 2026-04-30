if (window.location.protocol === 'file:') {
    alert("⚠️ Browsers block JavaScript modules when files are opened directly. Please use a local server (like Live Server or 'npx http-server') to run this project!");
}

import { dijkstra, solveMaxResourceDP, generateMaze, solveKnapsackDP } from './algorithms.js';

const canvas = document.getElementById('grid-canvas');
const ctx = canvas.getContext('2d');
const worldContainer = document.getElementById('world-container');

// State
let rows = 20;
let cols = 30;
let cellSize = 0;
let grid = [];
let obstacles = new Set();
let slimePos = { x: 2, y: 2 };
let targetPos = null;
let currentPath = [];
let mode = 'draw'; // 'draw', 'move', 'dp'
let isMoving = false;
let resourceMode = false;
let resourceGrid = [];

// DOM Elements
const modeLabel = document.getElementById('current-mode');
const slimeStatus = document.getElementById('slime-status');
const algoLabel = document.getElementById('current-algo');

// Resize Observer to handle dynamic container size
const ro = new ResizeObserver(() => {
    resize();
});
ro.observe(worldContainer);

function init() {
    resize();
    resetWorld();
    requestAnimationFrame(gameLoop);
}

function resize() {
    const width = worldContainer.clientWidth;
    const height = worldContainer.clientHeight;
    if (width === 0 || height === 0) return;
    
    canvas.width = width;
    canvas.height = height;
    cellSize = canvas.width / cols;
    rows = Math.floor(canvas.height / cellSize);
    draw(); // Force immediate redraw
}

function resetWorld() {
    obstacles.clear();
    currentPath = [];
    targetPos = null;
    slimePos = { x: 2, y: 2 };
    resourceMode = false;
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    if (isMoving && currentPath.length > 0) {
        // Move slime one step at a time
        const nextStep = currentPath.shift();
        slimePos = nextStep;
        if (currentPath.length === 0) {
            isMoving = false;
            slimeStatus.innerText = 'Arrived';
        } else {
            slimeStatus.innerText = 'Exploring...';
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Restored Lines)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= cols; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, rows * cellSize);
        ctx.stroke();
    }
    for (let j = 0; j <= rows; j++) {
        ctx.beginPath();
        ctx.moveTo(0, j * cellSize);
        ctx.lineTo(cols * cellSize, j * cellSize);
        ctx.stroke();
    }

    // Draw Obstacles (Multi-colored Pastel Rounded Tiles)
    const wallColors = ['#ffcad4', '#b9fbc0', '#f1c0e8', '#a3c4f3', '#fbf8cc', '#cfbaf0'];
    obstacles.forEach(key => {
        const [x, y] = key.split(',').map(Number);
        ctx.fillStyle = wallColors[(x + y) % wallColors.length];
        drawRoundedRect(x * cellSize + 3, y * cellSize + 3, cellSize - 6, cellSize - 6, 8);
    });

    // Draw Resource Grid if DP mode
    if (resourceMode) {
        ctx.font = '10px Outfit';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const val = resourceGrid[y][x];
                ctx.fillStyle = `rgba(255, 209, 102, ${val / 15})`;
                ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                ctx.fillStyle = '#1d3557';
                ctx.fillText(val, x * cellSize + cellSize / 2, y * cellSize + cellSize / 2);
            }
        }
    }

    // Draw Path
    if (currentPath.length > 0) {
        ctx.fillStyle = 'rgba(181, 131, 141, 0.3)';
        currentPath.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x * cellSize + cellSize / 2, p.y * cellSize + cellSize / 2, cellSize / 4, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // Draw Target
    if (targetPos) {
        ctx.fillStyle = '#e5989b';
        ctx.beginPath();
        ctx.arc(targetPos.x * cellSize + cellSize / 2, targetPos.y * cellSize + cellSize / 2, cellSize / 3, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw Slime
    ctx.fillStyle = '#ffcad4';
    ctx.beginPath();
    const slimeX = slimePos.x * cellSize + cellSize / 2;
    const slimeY = slimePos.y * cellSize + cellSize / 2;
    ctx.arc(slimeX, slimeY, cellSize / 2.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Slime Blush
    ctx.fillStyle = 'rgba(255, 180, 162, 0.4)';
    ctx.beginPath();
    ctx.arc(slimeX - 7, slimeY + 2, 4, 0, Math.PI * 2);
    ctx.arc(slimeX + 7, slimeY + 2, 4, 0, Math.PI * 2);
    ctx.fill();

    // Slime Face
    ctx.fillStyle = '#5e548e';
    ctx.beginPath();
    ctx.arc(slimeX - 4, slimeY - 2, 2, 0, Math.PI * 2);
    ctx.arc(slimeX + 4, slimeY - 2, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.fill();
}

// Interactions
canvas.addEventListener('mousedown', handleInput);
canvas.addEventListener('mousemove', (e) => {
    if (e.buttons === 1 && mode === 'draw') handleInput(e);
});

function handleInput(e) {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / cellSize);
    const y = Math.floor((e.clientY - rect.top) / cellSize);

    if (x < 0 || x >= cols || y < 0 || y >= rows) return;

    if (mode === 'draw') {
        const key = `${x},${y}`;
        if (obstacles.has(key)) obstacles.delete(key);
        else obstacles.add(key);
    } else if (mode === 'move') {
        targetPos = { x, y };
        const path = dijkstra(null, slimePos, targetPos, obstacles, rows, cols);
        if (path) {
            currentPath = path;
            isMoving = true;
            algoLabel.innerText = 'Dijkstra';
        } else {
            slimeStatus.innerText = 'Unreachable!';
        }
    }
}

document.getElementById('btn-draw').onclick = () => {
    mode = 'draw';
    modeLabel.innerText = 'Building';
    setActive('btn-draw');
    resourceMode = false;
};

document.getElementById('btn-move').onclick = () => {
    mode = 'move';
    modeLabel.innerText = 'Directing';
    setActive('btn-move');
    resourceMode = false;
};

document.getElementById('btn-maze').onclick = () => {
    setActive('btn-maze');
    triggerMaze();
};

document.getElementById('btn-dp').onclick = () => {
    mode = 'dp';
    modeLabel.innerText = 'Solving DP';
    setActive('btn-dp');
    triggerDP();
};

document.getElementById('btn-knapsack').onclick = () => {
    setActive('btn-knapsack');
    triggerKnapsack();
};

document.getElementById('btn-clear').onclick = () => {
    resetWorld();
    slimeStatus.innerText = 'Waiting';
};

function setActive(id) {
    ['btn-draw', 'btn-move', 'btn-dp', 'btn-maze', 'btn-knapsack'].forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) btn.classList.toggle('active', btnId === id);
    });
}

function triggerMaze() {
    obstacles = generateMaze(rows, cols);
    slimeStatus.innerText = 'Maze Generated!';
}

function triggerKnapsack() {
    const items = Array.from({ length: 8 }, (_, i) => ({
        id: i + 1,
        name: `Gem ${i + 1}`,
        weight: Math.floor(Math.random() * 5) + 1,
        value: Math.floor(Math.random() * 20) + 10
    }));
    
    const capacity = 10;
    const { maxValue, selected } = solveKnapsackDP(items, capacity);
    
    const resultsDiv = document.getElementById('knapsack-results');
    resultsDiv.innerHTML = `
        <strong>Bag Capacity: ${capacity}kg</strong><br><br>
        <strong>Available Gems:</strong><br>
        ${items.map(it => `${it.name} (w: ${it.weight}, v: ${it.value})`).join('<br>')}
        <br><br>
        <strong>Optimal Selection (Max Value: ${maxValue}):</strong><br>
        ${selected.map(it => `✨ ${it.name}`).join(', ') || 'None'}
    `;
    
    document.getElementById('knapsack-overlay').style.display = 'flex';
}

function triggerDP() {
    resourceMode = true;
    resourceGrid = Array.from({ length: rows }, () => 
        Array.from({ length: cols }, () => Math.floor(Math.random() * 10) + 1)
    );
    
    algoLabel.innerText = 'DP Max Path';
    const result = solveMaxResourceDP(resourceGrid);
    currentPath = result.path;
    slimePos = { x: 0, y: 0 };
    isMoving = true;

    document.getElementById('dp-overlay').style.display = 'flex';
}

// Modal closing is handled by inline onclick in HTML

window.addEventListener('resize', resize);
init();
