import { ACHIEVEMENTS } from './tileCatalog';
import { AchievementDef, PlayerProgress } from './types';

const STORAGE_KEY = 'oodo_triple_match_progress_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultProgress(): PlayerProgress {
  return {
    level: 1,
    score: 0,
    bestScore: 0,
    coins: 120,
    hints: 3,
    shuffles: 2,
    undos: 3,
    totalMatches: 0,
    totalLevelsCompleted: 0,
    bestCombo: 0,
    powerUpsUsed: 0,
    daily: {
      streakDay: 0,
      lastClaimDate: null,
      totalClaims: 0,
    },
    claimedAchievements: [],
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      hapticsEnabled: true,
      countryCode: 'IN',
    },
    savedGame: null,
  };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      daily: {
        ...defaults.daily,
        ...(parsed.daily ?? {}),
      },
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
      },
      claimedAchievements: Array.isArray(parsed.claimedAchievements)
        ? parsed.claimedAchievements
        : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage quota or private mode fallback: fail silently
  }
}

export function canClaimDailyReward(progress: PlayerProgress): boolean {
  return progress.daily.lastClaimDate !== getTodayKey();
}

export function getEffectiveStreakDay(progress: PlayerProgress): number {
  const { lastClaimDate, streakDay } = progress.daily;
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  if (!lastClaimDate) return 0;
  if (lastClaimDate === today) return streakDay;
  if (lastClaimDate === yesterday) return streakDay % 7;
  return 0; // Streak reset gently to Day 1
}

export function getAchievementMetricValue(progress: PlayerProgress, metric: AchievementDef['metric']): number {
  switch (metric) {
    case 'levelsCompleted':
      return progress.totalLevelsCompleted;
    case 'totalMatches':
      return progress.totalMatches;
    case 'bestCombo':
      return progress.bestCombo;
    case 'bestScore':
      return progress.bestScore;
    case 'dailyClaims':
      return progress.daily.totalClaims;
    case 'powerUpsUsed':
      return progress.powerUpsUsed;
    default:
      return 0;
  }
}

export function countClaimableAchievements(progress: PlayerProgress): number {
  return ACHIEVEMENTS.filter((ach) => {
    if (progress.claimedAchievements.includes(ach.id)) return false;
    return getAchievementMetricValue(progress, ach.metric) >= ach.target;
  }).length;
}
