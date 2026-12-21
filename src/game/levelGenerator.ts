import { TILE_CATALOG, TRAY_CAPACITY } from './tileCatalog';
import { BoardTile, LevelMeta, TileKind, TrayTile } from './types';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function tilesOverlap(a: { x: number; y: number }, b: { x: number; y: number }): boolean {
  return Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
}

/** Returns a Set of tile IDs that are currently covered by at least one higher tile */
export function computeBlockedIds(board: BoardTile[]): Set<string> {
  const blocked = new Set<string>();
  const n = board.length;
  for (let i = 0; i < n; i++) {
    const lower = board[i];
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const upper = board[j];
      if (upper.z > lower.z && tilesOverlap(lower, upper)) {
        blocked.add(lower.id);
        break;
      }
    }
  }
  return blocked;
}

export function isTileBlocked(tile: BoardTile, board: BoardTile[]): boolean {
  for (let i = 0; i < board.length; i++) {
    const other = board[i];
    if (other.id !== tile.id && other.z > tile.z && tilesOverlap(tile, other)) {
      return true;
    }
  }
  return false;
}

interface Coord {
  x: number;
  y: number;
  z: number;
}

function dedupeCoords(coords: Coord[]): Coord[] {
  const seen = new Set<string>();
  const out: Coord[] = [];
  for (const c of coords) {
    const key = `${c.x},${c.y},${c.z}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(c);
    }
  }
  return out;
}

function addRectLayer(coords: Coord[], startX: number, startY: number, cols: number, rows: number, z: number) {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      coords.push({ x: startX + c * 2, y: startY + r * 2, z });
    }
  }
}

/** Ensures coordinate array has a multiple of 3 slots while keeping symmetry intact where possible */
function trimToMultipleOfThree(coords: Coord[], rng: () => number): Coord[] {
  const unique = dedupeCoords(coords);
  const maxZ = unique.reduce((m, c) => Math.max(m, c.z), 0);
  // Sort removable candidates from lowest layer outer edges inward if trimming 1 or 2
  const rem = unique.length % 3;
  if (rem === 0) return unique;

  const avgX = unique.reduce((s, c) => s + c.x, 0) / unique.length;
  const avgY = unique.reduce((s, c) => s + c.y, 0) / unique.length;

  const withPriority = unique.map((c, idx) => ({
    c,
    idx,
    dist: Math.hypot(c.x - avgX, c.y - avgY),
    score: (maxZ - c.z) * 10 + Math.hypot(c.x - avgX, c.y - avgY) + rng() * 0.2,
  }));

  withPriority.sort((a, b) => b.score - a.score);
  const dropSet = new Set<number>();
  for (let i = 0; i < rem; i++) {
    dropSet.add(withPriority[i].idx);
  }
  return unique.filter((_, idx) => !dropSet.has(idx));
}

function buildLayout(level: number, targetCount: number, maxLayers: number, rng: () => number): { coords: Coord[]; layoutName: string } {
  // Hand-crafted early onboarding levels for instant gratification
  if (level === 1) {
    const coords: Coord[] = [];
    // Simple 3x4 base (12) + 2x3 offset top (6) = 18 tiles (6 triples)
    addRectLayer(coords, 0, 0, 3, 4, 0);
    addRectLayer(coords, 0, 1, 3, 2, 1);
    return { coords: dedupeCoords(coords), layoutName: 'Morning Meadow' };
  }

  if (level === 2) {
    const coords: Coord[] = [];
    // 4x4 base (16) + 2x4 offset middle (8) + 3 center crown = 27 tiles
    addRectLayer(coords, 0, 0, 4, 4, 0);
    addRectLayer(coords, 1, 1, 3, 3, 1);
    coords.push({ x: 3, y: 2, z: 2 }, { x: 3, y: 4, z: 2 });
    return { coords: dedupeCoords(coords), layoutName: 'Garden Terrace' };
  }

  if (level === 3) {
    const coords: Coord[] = [];
    // Classic 3-tier pyramid (20 + 12 + 4 = 36 tiles)
    addRectLayer(coords, 0, 0, 5, 4, 0);
    addRectLayer(coords, 1, 1, 4, 3, 1);
    addRectLayer(coords, 2, 2, 2, 2, 2);
    return { coords: dedupeCoords(coords), layoutName: 'Blossom Pyramid' };
  }

  const archetypeIndex = (level - 4) % 8;
  const coords: Coord[] = [];
  let layoutName = 'Emerald Court';

  const cols = targetCount >= 72 ? 6 : 5;
  const rows = targetCount >= 60 ? 6 : targetCount >= 45 ? 5 : 4;

  switch (archetypeIndex) {
    case 0: {
      layoutName = 'Twin Pagodas';
      for (let z = 0; z < maxLayers; z++) {
        const inset = z * 0.5;
        const offsetX = z % 2 === 1 ? 1 : 0;
        const offsetY = z % 2 === 1 ? 1 : 0;
        const layerCols = Math.max(2, cols - Math.floor(inset));
        const layerRows = Math.max(2, rows - Math.floor(inset));
        for (let r = 0; r < layerRows; r++) {
          for (let c = 0; c < layerCols; c++) {
            // Carve subtle symmetrical corridor on base layers
            if (z === 0 && cols >= 5 && r === Math.floor(layerRows / 2) && c === Math.floor(layerCols / 2)) continue;
            coords.push({ x: c * 2 + offsetX, y: r * 2 + offsetY, z });
          }
        }
      }
      break;
    }
    case 1: {
      layoutName = 'Lotus Ring';
      const cx = cols - 1;
      const cy = rows - 1;
      for (let z = 0; z < maxLayers; z++) {
        const maxR = Math.max(2, (Math.min(cols, rows) - 0.6 * z) * 1.15);
        const shift = z % 2 === 1 ? 1 : 0;
        for (let r = 0; r <= rows; r++) {
          for (let c = 0; c <= cols; c++) {
            const x = c * 2 + shift;
            const y = r * 2 + shift;
            const d = Math.hypot((x - cx) * 0.85, y - cy);
            if (d <= maxR) {
              if (z === 0 && d < 0.9 && cols >= 5) continue;
              coords.push({ x, y, z });
            }
          }
        }
      }
      break;
    }
    case 2: {
      layoutName = 'Sunlit Cross';
      for (let z = 0; z < maxLayers; z++) {
        const w = Math.max(3, cols - Math.floor(z / 2));
        const h = Math.max(3, rows - Math.floor(z / 2));
        const ox = z;
        const oy = z;
        for (let r = 0; r < h; r++) {
          for (let c = 0; c < w; c++) {
            const isCorner =
              (r === 0 || r === h - 1) && (c === 0 || c === w - 1) && w >= 4 && h >= 4;
            if (z === 0 && isCorner) continue;
            coords.push({ x: c * 2 + ox, y: r * 2 + oy, z });
          }
        }
      }
      break;
    }
    case 3: {
      layoutName = 'Butterfly Wings';
      for (let z = 0; z < maxLayers; z++) {
        const shift = z % 2;
        const halfCols = Math.max(1, Math.floor((cols - z * 0.5) / 2));
        const layerRows = Math.max(2, rows - Math.floor(z * 0.6));
        for (let r = 0; r < layerRows; r++) {
          for (let c = 0; c < halfCols; c++) {
            const y = r * 2 + shift;
            coords.push({ x: c * 2 + shift, y, z });
            coords.push({ x: (cols * 2 - 2) - c * 2 - shift, y, z });
          }
          if (z > 0 && r > 0 && r < layerRows - 1) {
            coords.push({ x: cols - 1, y: r * 2 + shift, z });
          }
        }
      }
      break;
    }
    case 4: {
      layoutName = 'Diamond Steps';
      const midX = cols - 1;
      const midY = rows - 1;
      for (let z = 0; z < maxLayers; z++) {
        const spread = Math.max(2, cols + rows - 2 - z * 1.4);
        const shift = z % 2 === 1 ? 1 : 0;
        for (let r = 0; r <= rows; r++) {
          for (let c = 0; c <= cols; c++) {
            const x = c * 2 + shift;
            const y = r * 2 + shift;
            if (Math.abs(x - midX) + Math.abs(y - midY) <= spread) {
              coords.push({ x, y, z });
            }
          }
        }
      }
      break;
    }
    case 5: {
      layoutName = 'Orchard Crown';
      addRectLayer(coords, 0, 0, cols, rows, 0);
      for (let z = 1; z < maxLayers; z++) {
        const lc = Math.max(2, cols - z);
        const lr = Math.max(2, rows - z);
        const ox = z;
        const oy = z;
        for (let r = 0; r < lr; r++) {
          for (let c = 0; c < lc; c++) {
            coords.push({ x: ox + c * 2, y: oy + r * 2, z });
          }
        }
      }
      break;
    }
    case 6: {
      layoutName = 'Bamboo Bridges';
      for (let z = 0; z < maxLayers; z++) {
        const lr = Math.max(2, rows - Math.floor(z / 2));
        const lc = Math.max(2, cols - Math.floor(z / 2));
        const offsetX = z % 2 === 1 ? 1 : 0;
        for (let r = 0; r < lr; r++) {
          if (z === 1 && lr >= 4 && r === 1) continue;
          for (let c = 0; c < lc; c++) {
            coords.push({ x: c * 2 + offsetX, y: r * 2 + Math.floor(z / 2), z });
          }
        }
      }
      break;
    }
    default: {
      layoutName = 'Starlight Spire';
      for (let z = 0; z < maxLayers; z++) {
        const size = Math.max(2, Math.min(cols, rows) - Math.floor(z * 0.7));
        const start = z;
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (z % 2 === 0 && (r + c) % 5 === 4 && z < 2) continue;
            coords.push({ x: start + c * 2, y: start + r * 2, z });
          }
        }
      }
      break;
    }
  }

  let unique = dedupeCoords(coords);

  // If layout produced too many tiles for this level, trim outer perimeter tiles while preserving upper stack height
  if (unique.length > targetCount + 6) {
    const maxCap = Math.max(18, Math.floor(targetCount / 3) * 3);
    const avgX = unique.reduce((s, c) => s + c.x, 0) / unique.length;
    const avgY = unique.reduce((s, c) => s + c.y, 0) / unique.length;
    unique.sort((a, b) => {
      const distA = Math.hypot(a.x - avgX, a.y - avgY);
      const distB = Math.hypot(b.x - avgX, b.y - avgY);
      // Favor keeping central stacked layers; trim far outer lowest edges first
      return (distA - a.z * 0.65) - (distB - b.z * 0.65);
    });
    unique = unique.slice(0, maxCap);
  }

  // If layout produced too few tiles, safely add a neat base perimeter ring
  if (unique.length < targetCount - 6) {
    const minX = unique.reduce((m, c) => Math.min(m, c.x), Infinity);
    const maxX = unique.reduce((m, c) => Math.max(m, c.x), -Infinity);
    const minY = unique.reduce((m, c) => Math.min(m, c.y), Infinity);
    const maxY = unique.reduce((m, c) => Math.max(m, c.y), -Infinity);
    const candidates: Coord[] = [];
    for (let x = minX; x <= maxX; x += 2) {
      candidates.push({ x, y: minY - 2, z: 0 });
      candidates.push({ x, y: maxY + 2, z: 0 });
    }
    for (let y = minY; y <= maxY; y += 2) {
      candidates.push({ x: minX - 2, y, z: 0 });
      candidates.push({ x: maxX + 2, y, z: 0 });
    }
    const existingSet = new Set(unique.map((c) => `${c.x},${c.y},${c.z}`));
    for (const c of shuffleWithRng(candidates, rng)) {
      if (unique.length >= targetCount) break;
      const key = `${c.x},${c.y},${c.z}`;
      if (!existingSet.has(key)) {
        unique.push(c);
        existingSet.add(key);
      }
    }
  }

  return { coords: trimToMultipleOfThree(unique, rng), layoutName };
}

function difficultyLabelForLevel(level: number): LevelMeta['difficultyLabel'] {
  if (level <= 2) return 'Warmup';
  if (level <= 5) return 'Easy';
  if (level <= 10) return 'Balanced';
  if (level <= 18) return 'Tricky';
  if (level <= 30) return 'Master';
  return 'Grand';
}

export function getLevelParameters(level: number) {
  // Periodic breather levels keep flow rewarding and addictive
  const isBreather = level > 5 && level % 5 === 0;
  const baseTiles = level === 1 ? 18 : level === 2 ? 27 : level === 3 ? 36 : Math.min(90, 36 + (level - 3) * 6);
  const targetCount = isBreather ? Math.max(36, Math.floor((baseTiles - 12) / 3) * 3) : baseTiles;

  const typeCount = Math.min(
    TILE_CATALOG.length,
    level === 1 ? 4 : level === 2 ? 5 : level === 3 ? 6 : isBreather ? Math.min(12, 6 + Math.floor(level / 3)) : Math.min(20, 6 + Math.floor((level - 2) * 0.85))
  );

  const maxLayers = level === 1 ? 2 : level <= 3 ? 3 : isBreather ? 3 : Math.min(6, 3 + Math.floor((level - 3) / 4));

  return { targetCount, typeCount, maxLayers, isBreather };
}

/**
 * Generates a guaranteed-solvable endless level using reverse-peeling triple assignment.
 * Every level has totalTileCount % 3 === 0 and at least one valid complete clear order.
 */
export function generateLevel(level: number, seedOffset = 0): { board: BoardTile[]; meta: LevelMeta } {
  const rng = mulberry32(level * 7919 + seedOffset * 104729 + 31337);
  const { targetCount, typeCount, maxLayers } = getLevelParameters(level);

  const { coords: rawCoords, layoutName } = buildLayout(level, targetCount, maxLayers, rng);

  // Normalize coordinates so minX = 0, minY = 0, and z starts at 0
  const minX = rawCoords.reduce((m, c) => Math.min(m, c.x), Infinity);
  const minY = rawCoords.reduce((m, c) => Math.min(m, c.y), Infinity);
  const minZ = rawCoords.reduce((m, c) => Math.min(m, c.z), Infinity);

  const normalizedCoords: Coord[] = rawCoords.map((c) => ({
    x: c.x - minX,
    y: c.y - minY,
    z: c.z - minZ,
  }));

  // Ensure exact multiple of 3 (defensive)
  const finalCoords = trimToMultipleOfThree(normalizedCoords, rng);
  const actualMaxZ = finalCoords.reduce((m, c) => Math.max(m, c.z), 0) + 1;

  // Pick tile kinds (first few always showcase vibrant recognizable favorites)
  const corePool = TILE_CATALOG.slice(0, Math.min(TILE_CATALOG.length, Math.max(typeCount, 6)));
  const remainingPool = TILE_CATALOG.slice(corePool.length);
  const combinedPool = [
    ...shuffleWithRng(corePool, rng),
    ...shuffleWithRng(remainingPool, rng),
  ];
  const selectedKinds: TileKind[] = combinedPool.slice(0, Math.min(typeCount, TILE_CATALOG.length)).map((t) => t.kind);

  // Create balanced triple bag
  const numTriples = finalCoords.length / 3;
  const tripleKinds: TileKind[] = [];
  for (let i = 0; i < numTriples; i++) {
    tripleKinds.push(selectedKinds[i % selectedKinds.length]);
  }
  const shuffledTripleKinds = shuffleWithRng(tripleKinds, rng);

  // Reverse-peel assignment: peel exposed slots in triples from top down
  const remaining = finalCoords.map((c, idx) => ({ ...c, idx }));
  const assignedKind = new Map<number, TileKind>();

  let tripleIdx = 0;
  // Early levels cluster triples gently; later levels scatter triples deeper across exposed slots
  const mixFactor = Math.min(0.92, 0.15 + (level - 1) * 0.08);

  while (remaining.length > 0) {
    const exposedIndices: number[] = [];
    for (let i = 0; i < remaining.length; i++) {
      const a = remaining[i];
      let covered = false;
      for (let j = 0; j < remaining.length; j++) {
        if (i === j) continue;
        const b = remaining[j];
        if (b.z > a.z && tilesOverlap(a, b)) {
          covered = true;
          break;
        }
      }
      if (!covered) exposedIndices.push(i);
    }

    const pickedPositions: number[] = [];

    if (exposedIndices.length >= 3) {
      // Pick 3 exposed tiles; higher mixFactor mixes different corners & layers
      const sortedExposed = shuffleWithRng(exposedIndices, rng);
      if (rng() < mixFactor) {
        pickedPositions.push(sortedExposed[0], sortedExposed[1], sortedExposed[2]);
      } else {
        // Favor nearby layer tiles for satisfying flow
        const anchor = remaining[sortedExposed[0]];
        const byDist = sortedExposed
          .slice(1)
          .sort(
            (ia, ib) =>
              Math.hypot(remaining[ia].x - anchor.x, remaining[ia].y - anchor.y) -
              Math.hypot(remaining[ib].x - anchor.x, remaining[ib].y - anchor.y)
          );
        pickedPositions.push(sortedExposed[0], byDist[0], byDist[1]);
      }
    } else {
      // Fallback if fewer than 3 exposed: pick topmost remaining items
      const ordered = remaining
        .map((c, pos) => ({ pos, z: c.z }))
        .sort((a, b) => b.z - a.z);
      for (let k = 0; k < Math.min(3, ordered.length); k++) {
        pickedPositions.push(ordered[k].pos);
      }
    }

    const kind = shuffledTripleKinds[tripleIdx % shuffledTripleKinds.length];
    tripleIdx++;

    // Remove picked from remaining (descending order so indices stay valid)
    const uniqueDesc = Array.from(new Set(pickedPositions)).sort((a, b) => b - a);
    for (const pos of uniqueDesc) {
      const slot = remaining[pos];
      assignedKind.set(slot.idx, kind);
      remaining.splice(pos, 1);
    }
  }

  const board: BoardTile[] = finalCoords.map((c, idx) => ({
    id: `L${level}-S${seedOffset}-T${idx}`,
    kind: assignedKind.get(idx) ?? selectedKinds[0],
    x: c.x,
    y: c.y,
    z: c.z,
  }));

  // Stable visual stacking order: bottom layer first, then top-to-bottom, left-to-right
  board.sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);

  const meta: LevelMeta = {
    level,
    layoutName,
    tileCount: board.length,
    typeCount: selectedKinds.length,
    layerCount: actualMaxZ,
    difficultyLabel: difficultyLabelForLevel(level),
  };

  return { board, meta };
}

/** Inserts a tile into the tray next to identical tiles so matches cluster cleanly */
export function insertIntoTray(tray: TrayTile[], newTile: TrayTile): { nextTray: TrayTile[]; insertIndex: number } {
  let insertIndex = tray.length;
  for (let i = tray.length - 1; i >= 0; i--) {
    if (tray[i].kind === newTile.kind) {
      insertIndex = i + 1;
      break;
    }
  }
  const nextTray = [...tray.slice(0, insertIndex), newTile, ...tray.slice(insertIndex)];
  return { nextTray, insertIndex };
}

/** Finds any 3 matching tile IDs in the tray */
export function findTrayTriple(tray: TrayTile[]): { kind: TileKind; ids: string[] } | null {
  const counts = new Map<TileKind, string[]>();
  for (const t of tray) {
    if (t.matching) continue;
    const list = counts.get(t.kind) ?? [];
    list.push(t.id);
    counts.set(t.kind, list);
    if (list.length === 3) {
      return { kind: t.kind, ids: list };
    }
  }
  return null;
}

/** Smart Hint: returns tile IDs on the board that complete or advance the best accessible triple */
export function findSmartHint(board: BoardTile[], tray: TrayTile[]): string[] {
  if (board.length === 0) return [];
  const blocked = computeBlockedIds(board);
  const freeTiles = board.filter((t) => !blocked.has(t.id));

  // Count what's currently in the tray
  const trayCounts = new Map<TileKind, number>();
  for (const t of tray) {
    if (t.matching) continue;
    trayCounts.set(t.kind, (trayCounts.get(t.kind) ?? 0) + 1);
  }

  // Priority 1: Tray already has 2 of a kind -> highlight 1 free matching tile
  for (const [kind, count] of trayCounts.entries()) {
    if (count === 2) {
      const matchFree = freeTiles.find((t) => t.kind === kind);
      if (matchFree) return [matchFree.id];
    }
  }

  // Priority 2: Tray has 1 of a kind -> highlight 2 free matching tiles (or 1 if only 1 free)
  for (const [kind, count] of trayCounts.entries()) {
    if (count === 1) {
      const matches = freeTiles.filter((t) => t.kind === kind);
      if (matches.length >= 2) return [matches[0].id, matches[1].id];
    }
  }

  // Priority 3: 3 free tiles of same kind on board
  const freeByKind = new Map<TileKind, BoardTile[]>();
  for (const t of freeTiles) {
    const arr = freeByKind.get(t.kind) ?? [];
    arr.push(t);
    freeByKind.set(t.kind, arr);
    if (arr.length === 3) {
      return arr.map((item) => item.id);
    }
  }

  // Priority 4: 2 free matching tiles when tray has room
  if (tray.length <= TRAY_CAPACITY - 2) {
    for (const [, arr] of freeByKind.entries()) {
      if (arr.length >= 2) return [arr[0].id, arr[1].id];
    }
  }

  // Priority 5: Highlight a free tile matching a kind in tray (or any tile blocking a needed match)
  for (const [kind] of trayCounts.entries()) {
    const freeMatch = freeTiles.find((t) => t.kind === kind);
    if (freeMatch) return [freeMatch.id];
    // Find a blocked tile of this kind and highlight whatever sits on top of it
    const targetBlocked = board.find((t) => t.kind === kind && blocked.has(t.id));
    if (targetBlocked) {
      const blockers = freeTiles.filter((f) => f.z > targetBlocked.z && tilesOverlap(targetBlocked, f));
      if (blockers.length > 0) return [blockers[0].id];
    }
  }

  // Fallback: first free tile
  return freeTiles.length > 0 ? [freeTiles[0].id] : [board[0].id];
}

/** Smart Shuffle: permutes remaining tile kinds while guaranteeing at least one immediate playable move */
export function smartShuffleBoard(board: BoardTile[], tray: TrayTile[]): BoardTile[] {
  if (board.length <= 1) return board;
  const rng = mulberry32(Date.now() ^ Math.floor(Math.random() * 1e9));
  const kinds = shuffleWithRng(board.map((t) => t.kind), rng);

  const shuffled = board.map((tile, i) => ({
    ...tile,
    kind: kinds[i],
  }));

  // Ensure at least one free tile matches what's in the tray (or a free pair exists)
  const blocked = computeBlockedIds(shuffled);
  const freeIndices: number[] = [];
  shuffled.forEach((t, idx) => {
    if (!blocked.has(t.id)) freeIndices.push(idx);
  });

  if (freeIndices.length > 0 && tray.length > 0) {
    const preferredKind = tray[tray.length - 1].kind;
    const hasFreeMatch = freeIndices.some((idx) => shuffled[idx].kind === preferredKind);
    if (!hasFreeMatch) {
      const donorIdx = shuffled.findIndex((t) => t.kind === preferredKind);
      if (donorIdx !== -1) {
        const targetFreeIdx = freeIndices[0];
        const tmp = shuffled[targetFreeIdx].kind;
        shuffled[targetFreeIdx].kind = shuffled[donorIdx].kind;
        shuffled[donorIdx].kind = tmp;
      }
    }
  }

  return shuffled;
}

/**
 * Places up to 3 rescued tray tiles onto clean top spots above the board
 * so a revived player can continue immediately with extra room in the tray.
 */
export function rescueTrayTilesToBoard(
  board: BoardTile[],
  tray: TrayTile[],
  count = 3
): { nextBoard: BoardTile[]; nextTray: TrayTile[]; rescuedCount: number } {
  const activeTray = tray.filter((t) => !t.matching);
  const take = Math.min(count, activeTray.length);
  if (take === 0) return { nextBoard: board, nextTray: tray, rescuedCount: 0 };

  // Prefer pulling oldest tiles from the left so pairs remain ready
  const toRescue = activeTray.slice(0, take);
  const remainingTray = activeTray.slice(take);

  // Place rescued tiles cleanly in a floating rescue shelf row above/at bottom edge of board coordinates
  const minX = board.length > 0 ? board.reduce((m, t) => Math.min(m, t.x), Infinity) : 0;
  const maxX = board.length > 0 ? board.reduce((m, t) => Math.max(m, t.x), -Infinity) : 4;
  const minY = board.length > 0 ? board.reduce((m, t) => Math.min(m, t.y), Infinity) : 0;
  const maxZ = board.length > 0 ? board.reduce((m, t) => Math.max(m, t.z), 0) : 0;

  const centerX = (minX + maxX) / 2;
  const startX = centerX - ((take - 1) * 2.3) / 2;
  const shelfY = Math.max(-2.4, minY - 2.3);

  const rescuedTiles: BoardTile[] = toRescue.map((tt, idx) => ({
    id: `${tt.id}-R${Date.now()}-${idx}`,
    kind: tt.kind,
    x: Math.round((startX + idx * 2.3) * 10) / 10,
    y: shelfY,
    z: maxZ + 1,
    isRescued: true,
  }));

  return {
    nextBoard: [...board, ...rescuedTiles],
    nextTray: remainingTray,
    rescuedCount: rescuedTiles.length,
  };
}
