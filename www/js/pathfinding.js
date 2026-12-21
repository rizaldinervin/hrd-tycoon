/* ==========================================================================
   PATHFINDING.JS — Room-Wall-Aware & Furniture-Collision A* Pathfinding
   Guarantees characters NEVER clip through walls or solid furniture.
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.Pathfinding = (function () {
  let roomGrid = [];
  let solidGrid = [];
  let doorSet = new Set();
  let currentStage = 1;

  function doorKey(x1, y1, x2, y2) {
    if (x1 < x2 || (x1 === x2 && y1 < y2)) {
      return x1 + "," + y1 + "-" + x2 + "," + y2;
    }
    return x2 + "," + y2 + "-" + x1 + "," + y1;
  }

  function rebuildGrid(stage) {
    currentStage = stage || 1;
    const cols = HRD.CONFIG.GRID_COLS;
    const rows = HRD.CONFIG.GRID_ROWS;

    roomGrid = [];
    solidGrid = [];
    for (let y = 0; y < rows; y++) {
      roomGrid[y] = new Array(cols).fill(null);
      solidGrid[y] = new Array(cols).fill(false);
    }

    // Assign rooms
    HRD.CONFIG.ROOMS.forEach(function (rm) {
      for (let y = rm.y; y < rm.y + rm.h; y++) {
        for (let x = rm.x; x < rm.x + rm.w; x++) {
          if (y >= 0 && y < rows && x >= 0 && x < cols) {
            roomGrid[y][x] = rm.id;
            if (rm.minStage > currentStage) {
              solidGrid[y][x] = true; // Locked expansion zone
            }
          }
        }
      }
    });

    // Mark solid decorative/functional furniture
    HRD.CONFIG.FURNITURE.forEach(function (f) {
      if (!f.solid) return;
      for (let dy = 0; dy < (f.h || 1); dy++) {
        for (let dx = 0; dx < (f.w || 1); dx++) {
          const tx = f.x + dx;
          const ty = f.y + dy;
          if (ty >= 0 && ty < rows && tx >= 0 && tx < cols) {
            solidGrid[ty][tx] = true;
          }
        }
      }
    });

    // Mark active workstation desks as solid (chairs/seats stay walkable!)
    HRD.CONFIG.WORKSTATIONS.forEach(function (ws) {
      if (ws.minStage <= currentStage) {
        if (ws.deskY >= 0 && ws.deskY < rows && ws.deskX >= 0 && ws.deskX < cols) {
          solidGrid[ws.deskY][ws.deskX] = true;
        }
      }
    });

    // Register doorways
    doorSet = new Set();
    HRD.CONFIG.DOORS.forEach(function (d) {
      doorSet.add(doorKey(d.x1, d.y1, d.x2, d.y2));
    });
  }

  function isWalkable(x, y) {
    if (x < 0 || y < 0 || x >= HRD.CONFIG.GRID_COLS || y >= HRD.CONFIG.GRID_ROWS) {
      return false;
    }
    return !solidGrid[y][x];
  }

  function canStep(x1, y1, x2, y2) {
    if (!isWalkable(x2, y2)) return false;
    const r1 = roomGrid[y1][x1];
    const r2 = roomGrid[y2][x2];
    if (r1 === r2) return true;
    return doorSet.has(doorKey(x1, y1, x2, y2));
  }

  function getRoomAt(x, y) {
    const gx = Math.round(x);
    const gy = Math.round(y);
    if (gx < 0 || gy < 0 || gx >= HRD.CONFIG.GRID_COLS || gy >= HRD.CONFIG.GRID_ROWS) {
      return null;
    }
    return roomGrid[gy][gx];
  }

  function findNearestWalkable(tx, ty) {
    if (isWalkable(tx, ty)) return { x: tx, y: ty };
    for (let rad = 1; rad <= 3; rad++) {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (isWalkable(tx + dx, ty + dy)) {
            return { x: tx + dx, y: ty + dy };
          }
        }
      }
    }
    return null;
  }

  function findPath(sx, sy, ex, ey) {
    const startX = Math.max(0, Math.min(HRD.CONFIG.GRID_COLS - 1, Math.round(sx)));
    const startY = Math.max(0, Math.min(HRD.CONFIG.GRID_ROWS - 1, Math.round(sy)));
    const goal = findNearestWalkable(Math.round(ex), Math.round(ey));
    if (!goal) return [];
    if (startX === goal.x && startY === goal.y) return [];

    const key = function (x, y) { return x + "," + y; };
    const startKey = key(startX, startY);
    const goalKey = key(goal.x, goal.y);

    const open = [{ x: startX, y: startY, g: 0, f: Math.abs(goal.x - startX) + Math.abs(goal.y - startY) }];
    const cameFrom = {};
    const gScore = {};
    gScore[startKey] = 0;
    const closed = new Set();

    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ];

    let iterations = 0;
    while (open.length > 0 && iterations < 1200) {
      iterations++;
      // Pop lowest f
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[bestIdx].f) bestIdx = i;
      }
      const cur = open.splice(bestIdx, 1)[0];
      const curKey = key(cur.x, cur.y);

      if (curKey === goalKey) {
        const path = [];
        let k = goalKey;
        while (k && k !== startKey) {
          const parts = k.split(",");
          path.unshift({ x: parseInt(parts[0], 10), y: parseInt(parts[1], 10) });
          k = cameFrom[k];
        }
        return path;
      }

      if (closed.has(curKey)) continue;
      closed.add(curKey);

      for (let d = 0; d < dirs.length; d++) {
        const nx = cur.x + dirs[d].dx;
        const ny = cur.y + dirs[d].dy;
        const nk = key(nx, ny);
        if (closed.has(nk)) continue;
        if (!canStep(cur.x, cur.y, nx, ny)) continue;

        const tentativeG = cur.g + 1;
        if (gScore[nk] === undefined || tentativeG < gScore[nk]) {
          cameFrom[nk] = curKey;
          gScore[nk] = tentativeG;
          const h = Math.abs(goal.x - nx) + Math.abs(goal.y - ny);
          open.push({ x: nx, y: ny, g: tentativeG, f: tentativeG + h });
        }
      }
    }

    return [];
  }

  return {
    rebuildGrid: rebuildGrid,
    isWalkable: isWalkable,
    canStep: canStep,
    getRoomAt: getRoomAt,
    findPath: findPath
  };
})();
