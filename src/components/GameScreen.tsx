import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Coins,
  Lightbulb,
  Pause,
  Shuffle,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TranslationSet } from '../game/i18n';
import { computeBlockedIds, findSmartHint, findTrayTriple, insertIntoTray, isTileBlocked } from '../game/levelGenerator';
import { soundEngine } from '../game/soundEngine';
import { TILE_MAP, TRAY_CAPACITY } from '../game/tileCatalog';
import {
  BoardTile,
  BurstParticle,
  FloatingText,
  FlyingTileAnim,
  LevelMeta,
  PowerUpType,
  TrayTile,
} from '../game/types';
import { TileArtwork } from './TileArtwork';

const PORTRAIT_BG = '/src/assets/images/game_bg_garden_1797857650226.jpg';

interface GameScreenProps {
  level: number;
  meta: LevelMeta;
  strings: TranslationSet;
  board: BoardTile[];
  tray: TrayTile[];
  undoAvailable: boolean;
  score: number;
  levelScore: number;
  coins: number;
  combo: number;
  hints: number;
  shuffles: number;
  undos: number;
  muted: boolean;
  isPaused: boolean;
  hintIds: string[];
  shuffleAnimKey: number;
  lastMatchTimeRef: React.MutableRefObject<number>;
  onBoardStateChange: (nextBoard: BoardTile[], nextTray: TrayTile[], pushedUndo?: BoardTile, removedUndoIds?: string[]) => void;
  onMatchCleared: (count: number, nextCombo: number, points: number, coinsEarned: number) => void;
  onLevelComplete: () => void;
  onGameOver: () => void;
  onUsePowerUp: (type: PowerUpType) => void;
  onRequestHint: (ids: string[]) => void;
  onClearHints: () => void;
  onPause: () => void;
  onToggleMute: () => void;
  onOpenRefill: (type: PowerUpType) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  level,
  meta,
  strings,
  board,
  tray,
  undoAvailable,
  score,
  coins,
  combo,
  hints,
  shuffles,
  undos,
  muted,
  isPaused,
  hintIds,
  shuffleAnimKey,
  lastMatchTimeRef,
  onBoardStateChange,
  onMatchCleared,
  onLevelComplete,
  onGameOver,
  onUsePowerUp,
  onClearHints,
  onPause,
  onToggleMute,
  onOpenRefill,
}) => {
  const boardContainerRef = useRef<HTMLDivElement>(null);
  const traySlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tileElRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const rootRef = useRef<HTMLDivElement>(null);

  const [boardSize, setBoardSize] = useState({ width: 340, height: 380 });
  const [blockedShakeId, setBlockedShakeId] = useState<string | null>(null);
  const [flyingTiles, setFlyingTiles] = useState<FlyingTileAnim[]>([]);
  const [hiddenTrayIds, setHiddenTrayIds] = useState<Set<string>>(new Set());
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [trayDangerShake, setTrayDangerShake] = useState(false);
  const [isShuffleWobbling, setIsShuffleWobbling] = useState(false);

  const activeBoardRef = useRef(board);
  const activeTrayRef = useRef(tray);
  const comboRef = useRef(combo);
  const levelDoneRef = useRef(false);
  const gameOverRef = useRef(false);
  const matchCheckTimeoutRef = useRef<number | null>(null);
  const pendingTimeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    activeBoardRef.current = board;
  }, [board]);

  useEffect(() => {
    activeTrayRef.current = tray;
  }, [tray]);

  useEffect(() => {
    comboRef.current = combo;
  }, [combo]);

  useEffect(() => {
    levelDoneRef.current = false;
    gameOverRef.current = false;
  }, [level, meta.tileCount]);

  useEffect(() => {
    if (shuffleAnimKey <= 0) return;
    setIsShuffleWobbling(true);
    const id = window.setTimeout(() => setIsShuffleWobbling(false), 360);
    return () => window.clearTimeout(id);
  }, [shuffleAnimKey]);

  useEffect(() => {
    return () => {
      if (matchCheckTimeoutRef.current !== null) {
        window.clearTimeout(matchCheckTimeoutRef.current);
      }
      pendingTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
      pendingTimeoutsRef.current = [];
    };
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      pendingTimeoutsRef.current = pendingTimeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    pendingTimeoutsRef.current.push(id);
    return id;
  }, []);

  // Dynamically measure board area for maximum tile legibility on every Android & desktop viewport
  useLayoutEffect(() => {
    const el = boardContainerRef.current;
    if (!el) return;
    let rafId = 0;
    const measure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setBoardSize((prev) =>
            Math.abs(prev.width - rect.width) < 1 && Math.abs(prev.height - rect.height) < 1
              ? prev
              : { width: rect.width, height: rect.height }
          );
        }
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const blockedIds = useMemo(() => computeBlockedIds(board), [board]);
  const hintSet = useMemo(() => new Set(hintIds), [hintIds]);

  // Compute grid bounds cleanly so layout stays centered and spacious
  const bounds = useMemo(() => {
    if (board.length === 0) {
      return { minX: 0, maxX: 6, minY: 0, maxY: 6, spanUnitsX: 8, spanUnitsY: 8 };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const t of board) {
      if (t.x < minX) minX = t.x;
      if (t.x > maxX) maxX = t.x;
      if (t.y < minY) minY = t.y;
      if (t.y > maxY) maxY = t.y;
    }
    // Keep a minimum comfortable span so early levels don't create giant oversized tiles
    const rawSpanX = maxX - minX + 2;
    const rawSpanY = maxY - minY + 2;
    return {
      minX,
      maxX,
      minY,
      maxY,
      spanUnitsX: Math.max(rawSpanX, 6),
      spanUnitsY: Math.max(rawSpanY, 6),
    };
  }, [board]);

  // Calculate crisp tile pixel dimensions
  const layout = useMemo(() => {
    const padX = 18;
    const padY = 20;
    const availW = Math.max(180, boardSize.width - padX * 2);
    const availH = Math.max(180, boardSize.height - padY * 2);

    const tileWByWidth = (availW / bounds.spanUnitsX) * 2;
    const tileHByHeight = (availH / bounds.spanUnitsY) * 2;
    // Aspect ratio 1 : 1.09 feels like authentic tactile mahjong tiles
    const baseWidth = Math.min(tileWByWidth, tileHByHeight / 1.09, 68);
    const tileW = Math.max(36, Math.floor(baseWidth));
    const tileH = Math.floor(tileW * 1.09);

    const halfStepX = tileW / 2;
    const halfStepY = tileH / 2;

    const rawBoardW = (bounds.maxX - bounds.minX + 2) * halfStepX;
    const rawBoardH = (bounds.maxY - bounds.minY + 2) * halfStepY;

    const offsetX = Math.floor((boardSize.width - rawBoardW) / 2);
    const offsetY = Math.floor((boardSize.height - rawBoardH) / 2);

    return { tileW, tileH, halfStepX, halfStepY, offsetX, offsetY };
  }, [boardSize, bounds]);

  const spawnBurstAndFloat = useCallback(
    (centerX: number, centerY: number, color: string, points: number, nextCombo: number, coinsEarned: number) => {
      const batchId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newParticles: BurstParticle[] = [];
      const colors = [color, '#FBBF24', '#34D399', '#FFFDF7'];
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
        const dist = 34 + Math.random() * 44;
        newParticles.push({
          id: `${batchId}-p${i}`,
          x: centerX,
          y: centerY,
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist - 14,
          color: colors[i % colors.length],
          size: 5 + Math.random() * 5,
        });
      }
      setParticles((prev) => [...prev, ...newParticles]);
      setFloatingTexts((prev) => [
        ...prev,
        {
          id: `${batchId}-f`,
          text: `+${points}`,
          subtext: nextCombo >= 2 ? `Combo ×${nextCombo}! · +${coinsEarned}` : `+${coinsEarned} coins`,
          x: centerX,
          y: centerY - 22,
          color: nextCombo >= 3 ? '#FDE047' : '#FFFFFF',
        },
      ]);

      scheduleTimeout(() => {
        setParticles((prev) => prev.filter((p) => !p.id.startsWith(batchId)));
      }, 650);
      scheduleTimeout(() => {
        setFloatingTexts((prev) => prev.filter((f) => !f.id.startsWith(batchId)));
      }, 900);
    },
    [scheduleTimeout]
  );

  const resolveTrayState = useCallback(() => {
    const currentTray = activeTrayRef.current;
    const triple = findTrayTriple(currentTray);

    if (triple) {
      const matchIdSet = new Set(triple.ids);
      // Mark matched tiles for pop animation
      const markedTray = currentTray.map((t) =>
        matchIdSet.has(t.id) ? { ...t, matching: true } : t
      );
      activeTrayRef.current = markedTray;
      onBoardStateChange(activeBoardRef.current, markedTray, undefined, triple.ids);

      const now = Date.now();
      const isChain = now - lastMatchTimeRef.current < 5500;
      const nextCombo = isChain ? comboRef.current + 1 : 1;
      lastMatchTimeRef.current = now;
      comboRef.current = nextCombo;

      const points = 30 + (nextCombo - 1) * 15;
      const coinsEarned = 5 + Math.min(10, Math.max(0, nextCombo - 1) * 2);

      soundEngine.playMatch(nextCombo);

      // Compute burst position over the middle matched tray slot
      const rootRect = rootRef.current?.getBoundingClientRect();
      const midMatchIndex = currentTray.findIndex((t) => t.id === triple.ids[1]);
      const slotEl = traySlotRefs.current[Math.max(0, midMatchIndex)];
      if (rootRect && slotEl) {
        const sr = slotEl.getBoundingClientRect();
        spawnBurstAndFloat(
          sr.left - rootRect.left + sr.width / 2,
          sr.top - rootRect.top + sr.height / 2,
          TILE_MAP[triple.kind].accent,
          points,
          nextCombo,
          coinsEarned
        );
      }

      scheduleTimeout(() => {
        const clearedTray = activeTrayRef.current.filter((t) => !matchIdSet.has(t.id));
        activeTrayRef.current = clearedTray;
        onBoardStateChange(activeBoardRef.current, clearedTray);
        onMatchCleared(3, nextCombo, points, coinsEarned);

        // Check if board & tray are completely clear -> Level Complete!
        if (activeBoardRef.current.length === 0 && clearedTray.length === 0 && !levelDoneRef.current) {
          levelDoneRef.current = true;
          soundEngine.playLevelComplete();
          scheduleTimeout(() => onLevelComplete(), 280);
          return;
        }

        // Check again in case another triple is sitting ready
        scheduleTimeout(() => resolveTrayState(), 45);
      }, 190);
      return;
    }

    // No triple found: check game over condition (all 7 slots filled without a match)
    const activeCount = currentTray.filter((t) => !t.matching).length;
    if (activeCount >= TRAY_CAPACITY && !gameOverRef.current && !levelDoneRef.current) {
      gameOverRef.current = true;
      setTrayDangerShake(true);
      soundEngine.playGameOver();
      scheduleTimeout(() => setTrayDangerShake(false), 380);
      scheduleTimeout(() => onGameOver(), 340);
    }
  }, [
    lastMatchTimeRef,
    onBoardStateChange,
    onGameOver,
    onLevelComplete,
    onMatchCleared,
    scheduleTimeout,
    spawnBurstAndFloat,
  ]);

  const handleTileClick = useCallback(
    (tile: BoardTile) => {
      if (isPaused || gameOverRef.current || levelDoneRef.current) return;
      soundEngine.unlock();

      const currentBoard = activeBoardRef.current;
      const currentTray = activeTrayRef.current;

      if (isTileBlocked(tile, currentBoard)) {
        soundEngine.playBlocked();
        setBlockedShakeId(tile.id);
        scheduleTimeout(() => setBlockedShakeId((prev) => (prev === tile.id ? null : prev)), 300);
        return;
      }

      const activeTrayCount = currentTray.filter((t) => !t.matching).length;
      if (activeTrayCount >= TRAY_CAPACITY) {
        soundEngine.playBlocked();
        return;
      }

      // Compute flying clone start/end before mutating state
      const rootRect = rootRef.current?.getBoundingClientRect();
      const tileEl = tileElRefs.current.get(tile.id);
      const { nextTray, insertIndex } = insertIntoTray(currentTray, {
        id: tile.id,
        kind: tile.kind,
        originTile: tile,
      });
      const slotEl = traySlotRefs.current[Math.min(insertIndex, TRAY_CAPACITY - 1)];

      const nextBoard = currentBoard.filter((t) => t.id !== tile.id);
      activeBoardRef.current = nextBoard;
      activeTrayRef.current = nextTray;

      // Clear any active hint on this tile
      if (hintSet.has(tile.id)) {
        onClearHints();
      }

      soundEngine.playTileTap(activeTrayCount);

      if (rootRect && tileEl && slotEl) {
        const tr = tileEl.getBoundingClientRect();
        const sr = slotEl.getBoundingClientRect();
        const anim: FlyingTileAnim = {
          id: tile.id,
          kind: tile.kind,
          startX: tr.left - rootRect.left,
          startY: tr.top - rootRect.top,
          endX: sr.left - rootRect.left + (sr.width - sr.width * 0.96) / 2,
          endY: sr.top - rootRect.top,
          size: tr.width,
          targetSize: sr.width * 0.96,
        };
        setHiddenTrayIds((prev) => {
          const copy = new Set(prev);
          copy.add(tile.id);
          return copy;
        });
        setFlyingTiles((prev) => [...prev, anim]);

        scheduleTimeout(() => {
          setFlyingTiles((prev) => prev.filter((f) => f.id !== tile.id));
          setHiddenTrayIds((prev) => {
            const copy = new Set(prev);
            copy.delete(tile.id);
            return copy;
          });
        }, 160);
      }

      onBoardStateChange(nextBoard, nextTray, tile);

      if (matchCheckTimeoutRef.current !== null) {
        window.clearTimeout(matchCheckTimeoutRef.current);
      }
      matchCheckTimeoutRef.current = window.setTimeout(() => {
        matchCheckTimeoutRef.current = null;
        resolveTrayState();
      }, 165);
    },
    [hintSet, isPaused, onBoardStateChange, onClearHints, resolveTrayState, scheduleTimeout]
  );

  const handlePowerUpClick = (type: PowerUpType) => {
    if (isPaused || gameOverRef.current || levelDoneRef.current) return;
    soundEngine.unlock();

    if (type === 'hint') {
      if (hints <= 0) {
        onOpenRefill('hint');
        return;
      }
      const targetIds = findSmartHint(board, tray);
      if (targetIds.length === 0) return;
      onUsePowerUp('hint');
      soundEngine.playPowerUp('hint');
      // Already handled by parent storing hintIds via callback or we highlight directly
      hintRequestFallback(targetIds);
      return;
    }

    if (type === 'shuffle') {
      if (shuffles <= 0) {
        onOpenRefill('shuffle');
        return;
      }
      if (board.length <= 1) return;
      onUsePowerUp('shuffle');
      soundEngine.playPowerUp('shuffle');
      return;
    }

    if (type === 'undo') {
      if (undos <= 0) {
        onOpenRefill('undo');
        return;
      }
      if (!undoAvailable || tray.length === 0) {
        soundEngine.playBlocked();
        return;
      }
      onUsePowerUp('undo');
      soundEngine.playPowerUp('undo');
    }
  };

  const hintRequestFallback = (ids: string[]) => {
    if (ids.length === 0) return;
    const evt = new CustomEvent('oodo-set-hint', { detail: ids });
    window.dispatchEvent(evt);
  };

  const activeTrayCount = tray.filter((t) => !t.matching).length;
  const isNearFull = activeTrayCount >= TRAY_CAPACITY - 1;
  const clearedCount = Math.max(0, meta.tileCount - board.length - activeTrayCount);
  const progressPct = meta.tileCount > 0 ? Math.min(100, Math.round((clearedCount / meta.tileCount) * 100)) : 0;

  return (
    <div
      ref={rootRef}
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#0D4F43]"
    >
      {/* Painted botanical background layer */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={PORTRAIT_BG}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-90 lg:opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A3E34]/65 via-[#0E5447]/20 to-[#09322A]/78" />
        {/* Soft desktop ambient radial clearing */}
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 56% 64% at 50% 48%, rgba(236, 245, 229, 0.24) 0%, rgba(12, 74, 62, 0.3) 65%, rgba(6, 36, 30, 0.78) 100%)',
          }}
        />
      </div>

      {/* Compact Top HUD */}
      <header className="pt-safe relative z-20 flex w-full shrink-0 items-center justify-between gap-2 px-3 pb-1.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="rounded-2xl bg-[#072E26]/90 px-3 py-1.5 border border-white/15">
            <div className="font-display text-base leading-none font-bold text-[#FEF3C7] tabular-nums whitespace-nowrap">
              {strings.level} {level}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-bold text-[#A9DFD0] whitespace-nowrap">
              <span>{meta.layoutName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{progressPct}%</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Score readout */}
          <div className="hidden xs:flex sm:flex flex-col items-end rounded-2xl bg-[#072E26]/90 px-3 py-1 border border-white/15">
            <span className="text-[10px] font-bold leading-none text-[#A9DFD0]">{strings.score}</span>
            <span className="font-display text-sm font-bold leading-tight text-white tabular-nums">
              {score.toLocaleString()}
            </span>
          </div>

          {/* Coins readout */}
          <div className="flex items-center gap-1.5 rounded-2xl bg-[#072E26]/90 px-2.5 py-1.5 border border-[#FBBF24]/30">
            <Coins className="h-4 w-4 text-[#FBBF24] shrink-0" />
            <span className="font-display text-sm font-bold text-[#FEF3C7] tabular-nums">
              {coins.toLocaleString()}
            </span>
          </div>

          {/* Mute toggle */}
          <button
            onClick={onToggleMute}
            className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-2xl bg-[#072E26]/78 text-white border border-white/15 transition hover:bg-[#0D493D] active:scale-95"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? <VolumeX className="h-4 w-4 text-[#FDA4AF]" /> : <Volume2 className="h-4 w-4 text-[#6EE7B7]" />}
          </button>

          {/* Pause */}
          <button
            onClick={onPause}
            className="flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-2xl bg-[#072E26]/78 text-white border border-white/15 transition hover:bg-[#0D493D] active:scale-95"
            aria-label="Pause game"
          >
            <Pause className="h-4 w-4 fill-white" />
          </button>
        </div>
      </header>

      {/* Thin progress line + compact mobile score/combo strip */}
      <div className="relative z-20 mx-auto flex w-full max-w-xl shrink-0 items-center justify-between gap-3 px-4 pb-1">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#062620]/65 border border-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#34D399] via-[#FBBF24] to-[#F59E0B] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#FEF3C7] tabular-nums whitespace-nowrap">
          <span className="sm:hidden">{score.toLocaleString()} pts</span>
          <span>{board.length} {strings.left}</span>
          {combo >= 2 && (
            <span className="text-[#FDE047]">· ×{combo}</span>
          )}
        </div>
      </div>

      {/* Main Interactive Game Board Area */}
      <main
        ref={boardContainerRef}
        className="board-contain relative z-10 mx-auto w-full max-w-3xl flex-1 overflow-hidden"
        aria-label="Tile puzzle board"
      >
        <div className={`relative h-full w-full ${isShuffleWobbling ? 'animate-shuffle-wobble' : ''}`}>
          {board.map((tile) => {
            const left = Math.round(layout.offsetX + (tile.x - bounds.minX) * layout.halfStepX);
            const layerLift = tile.z * Math.min(5, Math.max(3, layout.tileW * 0.085));
            const top = Math.round(layout.offsetY + (tile.y - bounds.minY) * layout.halfStepY - layerLift);
            return (
              <BoardTileButton
                key={tile.id}
                tile={tile}
                blocked={blockedIds.has(tile.id)}
                isHinted={hintSet.has(tile.id)}
                isShaking={blockedShakeId === tile.id}
                left={left}
                top={top}
                width={layout.tileW}
                height={layout.tileH}
                tileElRefs={tileElRefs}
                onSelect={handleTileClick}
              />
            );
          })}
        </div>
      </main>

      {/* Bottom Ergonomic Thumb Zone: 7-Slot Tray + Power-ups */}
      <section className="pb-safe relative z-20 mx-auto w-full max-w-md shrink-0 px-3 pb-3 pt-1">
        {/* Warning indicator only when 6/7 slots are full */}
        <div className="mb-1 flex h-4 items-center justify-center">
          {isNearFull && (
            <span className="font-display text-xs font-bold text-[#FECDD3] drop-shadow">
              {activeTrayCount >= TRAY_CAPACITY ? 'Tray full!' : '1 slot left — match carefully!'}
            </span>
          )}
        </div>

        {/* Carved walnut 7-slot tray */}
        <div
          className={`tray-wood relative rounded-2xl border-2 p-2 transition-colors duration-200 ${
            isNearFull ? 'border-[#FB7185] shadow-[0_0_20px_rgba(244,63,94,0.45)]' : 'border-[#C99B63]/65'
          } ${trayDangerShake ? 'animate-tile-blocked' : ''}`}
        >
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: TRAY_CAPACITY }).map((_, idx) => {
              const tt = tray[idx];
              const isHidden = tt ? hiddenTrayIds.has(tt.id) : false;
              const def = tt ? TILE_MAP[tt.kind] : null;
              return (
                <div
                  key={idx}
                  ref={(node) => {
                    traySlotRefs.current[idx] = node;
                  }}
                  className="tray-slot-well relative flex aspect-[1/1.08] w-full items-center justify-center rounded-[10px] p-[2px]"
                >
                  {tt && def && !isHidden && (
                    <div
                      className={`tile-face-tray flex h-full w-full items-center justify-center rounded-[9px] p-[3px] ${
                        tt.matching ? 'animate-match-pop' : ''
                      }`}
                    >
                      <div
                        className="flex h-full w-full items-center justify-center rounded-[6px] p-[1px]"
                        style={{ backgroundColor: `${def.tintBg}B0` }}
                      >
                        <TileArtwork kind={tt.kind} className="h-full w-full" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Power-up Bar */}
        <div className="mt-2.5 grid grid-cols-3 gap-2.5">
          <PowerUpButton
            icon={<Undo2 className="h-4 w-4" />}
            label={strings.undo}
            count={undos}
            disabled={undos > 0 && (!undoAvailable || tray.length === 0)}
            onClick={() => handlePowerUpClick('undo')}
          />
          <PowerUpButton
            icon={<Lightbulb className="h-4 w-4" />}
            label={strings.hint}
            count={hints}
            accent
            onClick={() => handlePowerUpClick('hint')}
          />
          <PowerUpButton
            icon={<Shuffle className="h-4 w-4" />}
            label={strings.shuffle}
            count={shuffles}
            disabled={shuffles > 0 && board.length <= 1}
            onClick={() => handlePowerUpClick('shuffle')}
          />
        </div>
      </section>

      {/* Flying tile clone animations */}
      {flyingTiles.map((ft) => (
        <FlyingTileClone key={ft.id} anim={ft} />
      ))}

      {/* Match particle bursts */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="pointer-events-none absolute z-50 rounded-full"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            // @ts-expect-error CSS custom properties for burst vector
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
            animation: 'particleBurst 0.56s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}
        />
      ))}

      {/* Floating score & combo callouts */}
      {floatingTexts.map((ft) => (
        <div
          key={ft.id}
          className="animate-score-float pointer-events-none absolute z-50 text-center"
          style={{ left: `${ft.x}px`, top: `${ft.y}px` }}
        >
          <div
            className="font-display text-2xl font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
            style={{ color: ft.color }}
          >
            {ft.text}
          </div>
          {ft.subtext && (
            <div className="whitespace-nowrap text-xs font-extrabold text-[#FEF3C7] drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
              {ft.subtext}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

interface PowerUpButtonProps {
  icon: React.ReactNode;
  label: string;
  count: number;
  accent?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

const PowerUpButton: React.FC<PowerUpButtonProps> = ({
  icon,
  label,
  count,
  accent = false,
  disabled = false,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl px-3 py-2 font-display text-sm font-bold transition whitespace-nowrap ${
        disabled
          ? 'cursor-not-allowed bg-[#1E4F45]/70 text-[#89B5A8] opacity-70'
          : accent
          ? 'btn-amber-3d text-[#3B1F04]'
          : 'btn-cream-3d text-[#0D4F43]'
      }`}
    >
      {icon}
      <span>{label}</span>
      <span
        className={`ml-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-extrabold tabular-nums ${
          count > 0
            ? accent
              ? 'bg-[#3B1F04] text-[#FDE68A]'
              : 'bg-[#0D4F43] text-white'
            : 'bg-[#E11D48] text-white'
        }`}
      >
        {count > 0 ? count : '+'}
      </span>
    </button>
  );
};

interface BoardTileButtonProps {
  tile: BoardTile;
  blocked: boolean;
  isHinted: boolean;
  isShaking: boolean;
  left: number;
  top: number;
  width: number;
  height: number;
  tileElRefs: React.MutableRefObject<Map<string, HTMLButtonElement>>;
  onSelect: (tile: BoardTile) => void;
}

const BoardTileButton: React.FC<BoardTileButtonProps> = React.memo(
  ({ tile, blocked, isHinted, isShaking, left, top, width, height, tileElRefs, onSelect }) => {
    const def = TILE_MAP[tile.kind];

    return (
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate3d(${left}px, ${top}px, 0)`,
          zIndex: tile.z * 100 + Math.round(tile.y * 5) + Math.round(tile.x),
        }}
      >
        <button
          ref={(node) => {
            if (node) tileElRefs.current.set(tile.id, node);
            else tileElRefs.current.delete(tile.id);
          }}
          type="button"
          onClick={() => onSelect(tile)}
          aria-label={`${def.name}${blocked ? ' (blocked)' : ''}`}
          className={`relative flex h-full w-full items-center justify-center rounded-[12px] p-[5px] outline-none focus-visible:ring-3 focus-visible:ring-[#FDE047] ${
            blocked
              ? 'tile-face-blocked cursor-default'
              : 'tile-face-active cursor-pointer transition-transform duration-100 active:translate-y-1 active:scale-[0.95]'
          } ${isShaking ? 'animate-tile-blocked' : ''}`}
        >
          <div
            className="flex h-full w-full items-center justify-center rounded-[8px] p-[2px]"
            style={{ backgroundColor: blocked ? 'rgba(148, 163, 184, 0.22)' : `${def.tintBg}C4` }}
          >
            <TileArtwork kind={tile.kind} className={`h-full w-full ${blocked ? 'opacity-55' : ''}`} />
          </div>

          {blocked && (
            <span
              className="pointer-events-none absolute inset-0 rounded-[12px] bg-[#2C3330]/18"
              aria-hidden="true"
            />
          )}

          {isHinted && (
            <span className="animate-hint-pulse pointer-events-none absolute -inset-[3px] rounded-[14px] border-[3.5px] border-[#FDE047] shadow-[0_0_12px_rgba(253,224,71,0.85)]" />
          )}

          {tile.isRescued && (
            <span
              className="pointer-events-none absolute top-1 right-1 h-2 w-2 rounded-full bg-[#F59E0B] ring-1 ring-white"
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    );
  }
);

BoardTileButton.displayName = 'BoardTileButton';

const FlyingTileClone: React.FC<{ anim: FlyingTileAnim }> = ({ anim }) => {
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setArrived(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const scale = anim.targetSize / anim.size;
  const dx = anim.endX - anim.startX;
  const dy = anim.endY - anim.startY;
  const def = TILE_MAP[anim.kind];

  return (
    <div
      className="tile-face-active pointer-events-none absolute left-0 top-0 z-[80] flex items-center justify-center rounded-[12px] p-[5px]"
      style={{
        width: `${anim.size}px`,
        height: `${anim.size * 1.09}px`,
        transformOrigin: 'top left',
        willChange: 'transform',
        transform: arrived
          ? `translate3d(${anim.startX + dx}px, ${anim.startY + dy}px, 0) scale(${scale})`
          : `translate3d(${anim.startX}px, ${anim.startY}px, 0) scale(1.05)`,
        transition: 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        className="flex h-full w-full items-center justify-center rounded-[8px] p-[2px]"
        style={{ backgroundColor: `${def.tintBg}B8` }}
      >
        <TileArtwork kind={anim.kind} className="h-full w-full" />
      </div>
    </div>
  );
};
