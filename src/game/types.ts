export type TileCategory = 'fruit' | 'animal' | 'sweet' | 'flower' | 'object';

export type TileKind =
  | 'strawberry'
  | 'orange'
  | 'blueberry'
  | 'watermelon'
  | 'avocado'
  | 'peach'
  | 'fox'
  | 'bee'
  | 'panda'
  | 'frog'
  | 'duck'
  | 'cupcake'
  | 'donut'
  | 'icecream'
  | 'honey'
  | 'blossom'
  | 'sunflower'
  | 'tulip'
  | 'clover'
  | 'star';

export interface TileDef {
  kind: TileKind;
  name: string;
  category: TileCategory;
  tintBg: string;
  accent: string;
}

export interface BoardTile {
  id: string;
  kind: TileKind;
  /** Grid coordinate in half-units (a tile occupies [x, x+2) x [y, y+2)) */
  x: number;
  y: number;
  /** Layer index, 0 is bottom, higher numbers sit on top */
  z: number;
  /** Marks tiles rescued from tray via Extra Life revive */
  isRescued?: boolean;
}

export interface TrayTile {
  id: string;
  kind: TileKind;
  originTile: BoardTile;
  matching?: boolean;
}

export interface UndoEntry {
  tile: BoardTile;
}

export interface LevelMeta {
  level: number;
  layoutName: string;
  tileCount: number;
  typeCount: number;
  layerCount: number;
  difficultyLabel: 'Warmup' | 'Easy' | 'Balanced' | 'Tricky' | 'Master' | 'Grand';
}

export interface SavedGameState {
  level: number;
  meta: LevelMeta;
  board: BoardTile[];
  tray: TrayTile[];
  undoStack: UndoEntry[];
  levelScore: number;
  combo: number;
  elapsedSeconds: number;
  revivesUsed: number;
  seedOffset: number;
  updatedAt: number;
}

export interface SettingsState {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  countryCode: string;
  indianLangCode?: string;
}

export interface DailyRewardState {
  streakDay: number; // 0..6 index of next claimable day
  lastClaimDate: string | null; // YYYY-MM-DD local date
  totalClaims: number;
}

export type PowerUpType = 'hint' | 'shuffle' | 'undo';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  target: number;
  coinReward: number;
  metric: 'levelsCompleted' | 'totalMatches' | 'bestCombo' | 'bestScore' | 'dailyClaims' | 'powerUpsUsed';
}

export interface PlayerProgress {
  level: number;
  score: number;
  bestScore: number;
  coins: number;
  hints: number;
  shuffles: number;
  undos: number;
  totalMatches: number;
  totalLevelsCompleted: number;
  bestCombo: number;
  powerUpsUsed: number;
  daily: DailyRewardState;
  claimedAchievements: string[];
  settings: SettingsState;
  savedGame: SavedGameState | null;
}

export type ScreenType = 'HOME' | 'PLAYING';

export type ModalType =
  | null
  | 'PAUSE'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER'
  | 'DAILY_REWARDS'
  | 'ACHIEVEMENTS'
  | 'SETTINGS'
  | 'REFILL_POWERUP'
  | 'LEVELS'
  | 'LANGUAGE';

export interface FlyingTileAnim {
  id: string;
  kind: TileKind;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  size: number;
  targetSize: number;
}

export interface FloatingText {
  id: string;
  text: string;
  subtext?: string;
  x: number;
  y: number;
  color: string;
}

export interface BurstParticle {
  id: string;
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
}
