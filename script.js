'use strict';

const SIZE = 12;
const START = 0;
const GOAL = SIZE * SIZE - 1;
const gridElement = document.getElementById('grid');
const walls = new Set();
let busy = false;
let lastResults = null;

const cellId = (r, c) => r * SIZE + c;
const coordinates = id => ({ r: Math.floor(id / SIZE), c: id % SIZE });
const manhattan = (a, b) => {
  const x = coordinates(a), y = coordinates(b);
  return Math.abs(x.r - y.r) + Math.abs(x.c - y.c);
};

function neighbors(id) {
  const {r, c} = coordinates(id);
  const list = [];
  if (c + 1 < SIZE) list.push(cellId(r, c + 1));
  if (r + 1 < SIZE) list.push(cellId(r + 1, c));
  if (c - 1 >= 0) list.push(cellId(r, c - 1));
  if (r - 1 >= 0) list.push(cellId(r - 1, c));
  return list.filter(n => !walls.has(n));
}

function reconstructPath(parent, end) {
  if (end !== START && !parent.has(end)) return [];
  const path = [];
  let current = end;
  while (current !== undefined) {
    path.push(current);
    if (current === START) break;
    current = parent.get(current);
  }
  return path[path.length - 1] === START ? path.reverse() : [];
}

function breadthFirstSearch() {
  const t0 = performance.now();
  const queue = [START], parent = new Map(), seen = new Set([START]), visited = [];
  let head = 0, found = false;
  while (head < queue.length) {
    const current = queue[head++];
    visited.push(current);
    if (current === GOAL) { found = true; break; }
    for (const next of neighbors(current)) {
      if (!seen.has(next)) {
        seen.add(next); parent.set(next, current); queue.push(next);
      }
    }
  }
  const path = found ? reconstructPath(parent, GOAL) : [];
  return {algorithm:'BFS', path, visited, cost:path.length ? path.length - 1 : null, elapsed:performance.now()-t0};
}

function aStarSearch() {
  const t0 = performance.now();
  const open = [START], openSet = new Set([START]), closed = new Set();
  const parent = new Map(), g = new Map([[START, 0]]), f = new Map([[START, manhattan(START, GOAL)]]);
  const visited = [];
  while (open.length) {
    // Ambil node dengan f terkecil; tie-break memakai h terkecil.
    let bestIndex = 0;
    for (let i = 1; i < open.length; i++) {
      const a = open[i], b = open[bestIndex];
      const fa = f.get(a) ?? Infinity, fb = f.get(b) ?? Infinity;
      if (fa < fb || (fa === fb && manhattan(a, GOAL) < manhattan(b, GOAL))) bestIndex = i;
    }
    const current = open.splice(bestIndex, 1)[0];
    openSet.delete(current);
    if (closed.has(current)) continue;
    closed.add(current); visited.push(current);
    if (current === GOAL) {
      const path = reconstructPath(parent, GOAL);
      return {algorithm:'A*', path, visited, cost:path.length-1, elapsed:performance.now()-t0};
    }
    for (const next of neighbors(current)) {
      if (closed.has(next)) continue;
      const tentativeG = (g.get(current) ?? Infinity) + 1;
      if (tentativeG < (g.get(next) ?? Infinity)) {
        parent.set(next, current); g.set(next, tentativeG);
        f.set(next, tentativeG + manhattan(next, GOAL));
        if (!openSet.has(next)) { open.push(next); openSet.add(next); }
      }
    }
  }
  return {algorithm:'A*', path:[], visited, cost:null, elapsed:performance.now()-t0};
}

function renderGrid(visited = [], path = []) {
  gridElement.innerHTML = '';
  const visitedSet = new Set(visited), pathSet = new Set(path);
  for (let id = 0; id < SIZE * SIZE; id++) {
    const cell = document.createElement('button');
    cell.type = 'button'; cell.className = 'cell'; cell.setAttribute('role','gridcell');
    cell.setAttribute('aria-label', `Baris ${coordinates(id).r+1}, kolom ${coordinates(id).c+1}`);
    if (walls.has(id)) cell.classList.add('wall');
    else if (pathSet.has(id) && id !== START && id !== GOAL) cell.classList.add('path');
    else if (visitedSet.has(id) && id !== START && id !== GOAL) cell.classList.add('visited');
    if (id === START) cell.classList.add('start');
    if (id === GOAL) cell.classList.add('goal');
    cell.addEventListener('click', () => {
      if (busy || id === START || id === GOAL) return;
      if (walls.has(id)) walls.delete(id); else walls.add(id);
      lastResults = null; clearMetrics(); renderGrid();
      setStatus('Peta diperbarui. Jalankan pencarian untuk menghitung rute.');
    });
    gridElement.appendChild(cell);
  }
}

function clearMetrics() {
  document.getElementById('metric-cost').textContent = '—';
  document.getElementById('metric-visited').textContent = '—';
  document.getElementById('metric-time').textContent = '—';
  document.getElementById('metric-status').textContent = 'Belum ada';
  document.getElementById('comparison').classList.add('hidden');
}
function setStatus(message) { document.getElementById('status').textContent = message; }
function showMetrics(result) {
  document.getElementById('metric-cost').textContent = result.cost === null ? 'Tidak ada' : result.cost;
  document.getElementById('metric-visited').textContent = result.visited.length;
  document.getElementById('metric-time').textContent = result.elapsed.toFixed(3);
  document.getElementById('metric-status').textContent = result.path.length ? 'Ditemukan' : 'Gagal';
}
function setBusy(value) {
  busy = value;
  ['run-btn','compare-btn','random-btn','clear-btn','algorithm'].forEach(id => document.getElementById(id).disabled = value);
}
function delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
async function animate(result) {
  setBusy(true);
  const visited = [];
  const path = new Set(result.path);
  // Animasi bertahap menampilkan proses eksplorasi node.
  for (let i = 0; i < result.visited.length; i++) {
    visited.push(result.visited[i]);
    if (i % 5 === 0 || i === result.visited.length - 1) {
      renderGrid(visited, []);
      await delay(12);
    }
  }
  renderGrid(result.visited, result.path);
  showMetrics(result);
  setStatus(result.path.length
    ? `${result.algorithm} menemukan rute dengan ${result.cost} langkah dan mengeksplorasi ${result.visited.length} node.`
    : `${result.algorithm} tidak menemukan rute. Periksa kembali obstacle.`);
  setBusy(false);
}
async function runSelected() {
  if (busy) return;
  const algorithm = document.getElementById('algorithm').value;
  const result = algorithm === 'astar' ? aStarSearch() : breadthFirstSearch();
  lastResults = result;
  await animate(result);
}
async function compareAlgorithms() {
  if (busy) return;
  const a = aStarSearch(), b = breadthFirstSearch();
  lastResults = a;
  document.getElementById('comparison').classList.remove('hidden');
  document.getElementById('comparison-content').innerHTML = `
    <table><thead><tr><th>Metrik</th><th>A* Search</th><th>BFS</th></tr></thead><tbody>
    <tr><td>Jalur ditemukan</td><td>${a.path.length ? 'Ya' : 'Tidak'}</td><td>${b.path.length ? 'Ya' : 'Tidak'}</td></tr>
    <tr><td>Total langkah</td><td>${a.cost ?? '—'}</td><td>${b.cost ?? '—'}</td></tr>
    <tr><td>Node dikunjungi</td><td>${a.visited.length}</td><td>${b.visited.length}</td></tr>
    <tr><td>Waktu (ms)</td><td>${a.elapsed.toFixed(3)}</td><td>${b.elapsed.toFixed(3)}</td></tr>
    </tbody></table>`;
  document.getElementById('algorithm').value = 'astar';
  await animate(a);
}
function randomObstacles() {
  walls.clear();
  for (let id = 0; id < SIZE * SIZE; id++) {
    if (id !== START && id !== GOAL && Math.random() < 0.23) walls.add(id);
  }
  lastResults = null; clearMetrics(); renderGrid();
  setStatus('Obstacle acak dibuat. Jalankan pencarian untuk melihat hasil.');
}
function resetBoard() {
  walls.clear(); lastResults = null; clearMetrics(); renderGrid();
  setStatus('Peta dikembalikan ke kondisi kosong.');
}
document.getElementById('run-btn').addEventListener('click', runSelected);
document.getElementById('compare-btn').addEventListener('click', compareAlgorithms);
document.getElementById('random-btn').addEventListener('click', randomObstacles);
document.getElementById('clear-btn').addEventListener('click', resetBoard);
document.getElementById('algorithm').addEventListener('change', e => {
  const isA = e.target.value === 'astar';
  document.getElementById('method-title').textContent = isA ? 'A* Search' : 'Breadth-First Search';
  document.getElementById('method-description').textContent = isA
    ? 'Memilih node berdasarkan f(n) = g(n) + h(n), dengan heuristik Manhattan Distance.'
    : 'Menjelajahi node per tingkat kedalaman menggunakan antrean (queue).';
});
renderGrid();
