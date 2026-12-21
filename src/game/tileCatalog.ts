import { AchievementDef, TileDef, TileKind } from './types';

export const TILE_CATALOG: TileDef[] = [
  { kind: 'strawberry', name: 'Strawberry', category: 'fruit', tintBg: '#FEE2E2', accent: '#DC2626' },
  { kind: 'bee', name: 'Honeybee', category: 'animal', tintBg: '#FEF3C7', accent: '#D97706' },
  { kind: 'blossom', name: 'Blossom', category: 'flower', tintBg: '#FCE7F3', accent: '#DB2777' },
  { kind: 'blueberry', name: 'Blueberry', category: 'fruit', tintBg: '#DBEAFE', accent: '#2563EB' },
  { kind: 'fox', name: 'Fox', category: 'animal', tintBg: '#FFEDD5', accent: '#EA580C' },
  { kind: 'cupcake', name: 'Cupcake', category: 'sweet', tintBg: '#F3E8FF', accent: '#9333EA' },
  { kind: 'avocado', name: 'Avocado', category: 'fruit', tintBg: '#DCFCE7', accent: '#16A34A' },
  { kind: 'sunflower', name: 'Sunflower', category: 'flower', tintBg: '#FEF9C3', accent: '#CA8A04' },
  { kind: 'orange', name: 'Tangerine', category: 'fruit', tintBg: '#FFEDD5', accent: '#F97316' },
  { kind: 'panda', name: 'Panda', category: 'animal', tintBg: '#E2E8F0', accent: '#334155' },
  { kind: 'donut', name: 'Donut', category: 'sweet', tintBg: '#FCE7F3', accent: '#BE185D' },
  { kind: 'watermelon', name: 'Watermelon', category: 'fruit', tintBg: '#DCFCE7', accent: '#E11D48' },
  { kind: 'frog', name: 'Tree Frog', category: 'animal', tintBg: '#D1FAE5', accent: '#059669' },
  { kind: 'icecream', name: 'Gelato', category: 'sweet', tintBg: '#CFFAFE', accent: '#0891B2' },
  { kind: 'tulip', name: 'Tulip', category: 'flower', tintBg: '#FFE4E6', accent: '#E11D48' },
  { kind: 'duck', name: 'Duckling', category: 'animal', tintBg: '#FEF9C3', accent: '#EAB308' },
  { kind: 'peach', name: 'Peach', category: 'fruit', tintBg: '#FFEDD5', accent: '#FB7185' },
  { kind: 'honey', name: 'Honey Jar', category: 'sweet', tintBg: '#FEF3C7', accent: '#B45309' },
  { kind: 'clover', name: 'Clover', category: 'flower', tintBg: '#D1FAE5', accent: '#15803D' },
  { kind: 'star', name: 'Gold Star', category: 'object', tintBg: '#FEF3C7', accent: '#D97706' },
];

export const TILE_MAP: Record<TileKind, TileDef> = TILE_CATALOG.reduce(
  (acc, item) => {
    acc[item.kind] = item;
    return acc;
  },
  {} as Record<TileKind, TileDef>
);

export const POWERUP_COSTS = {
  hint: 40,
  shuffle: 50,
  undo: 30,
} as const;

export interface DailyRewardTier {
  day: number;
  label: string;
  coins: number;
  hints?: number;
  shuffles?: number;
  undos?: number;
}

export const DAILY_REWARD_TIERS: DailyRewardTier[] = [
  { day: 1, label: 'Day 1', coins: 40 },
  { day: 2, label: 'Day 2', coins: 60, hints: 1 },
  { day: 3, label: 'Day 3', coins: 80, undos: 1 },
  { day: 4, label: 'Day 4', coins: 100, shuffles: 1 },
  { day: 5, label: 'Day 5', coins: 130, hints: 1 },
  { day: 6, label: 'Day 6', coins: 160, undos: 1, shuffles: 1 },
  { day: 7, label: 'Day 7', coins: 250, hints: 2, shuffles: 1, undos: 1 },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_bloom',
    title: 'First Bloom',
    description: 'Clear Level 1',
    target: 1,
    coinReward: 50,
    metric: 'levelsCompleted',
  },
  {
    id: 'triple_spark',
    title: 'Triple Spark',
    description: 'Match 25 triples',
    target: 25,
    coinReward: 75,
    metric: 'totalMatches',
  },
  {
    id: 'combo_weaver',
    title: 'Combo Weaver',
    description: 'Reach a 4x match combo',
    target: 4,
    coinReward: 100,
    metric: 'bestCombo',
  },
  {
    id: 'garden_regular',
    title: 'Garden Regular',
    description: 'Complete 5 levels',
    target: 5,
    coinReward: 120,
    metric: 'levelsCompleted',
  },
  {
    id: 'tile_collector',
    title: 'Tile Collector',
    description: 'Match 100 triples',
    target: 100,
    coinReward: 180,
    metric: 'totalMatches',
  },
  {
    id: 'score_climber',
    title: 'Score Climber',
    description: 'Reach a best score of 2,500',
    target: 2500,
    coinReward: 150,
    metric: 'bestScore',
  },
  {
    id: 'helper_touch',
    title: 'Clever Hand',
    description: 'Use 5 power-ups',
    target: 5,
    coinReward: 80,
    metric: 'powerUpsUsed',
  },
  {
    id: 'loyal_visitor',
    title: 'Daily Gardener',
    description: 'Claim 3 daily rewards',
    target: 3,
    coinReward: 140,
    metric: 'dailyClaims',
  },
  {
    id: 'botanical_master',
    title: 'Botanical Master',
    description: 'Complete 15 levels',
    target: 15,
    coinReward: 300,
    metric: 'levelsCompleted',
  },
  {
    id: 'unstoppable_streak',
    title: 'Sunlit Streak',
    description: 'Reach a 7x match combo',
    target: 7,
    coinReward: 220,
    metric: 'bestCombo',
  },
];

export const TRAY_CAPACITY = 7;
