import React from 'react';
import {
  Award,
  Check,
  Coins,
  Gift,
  Heart,
  Home,
  Lightbulb,
  Lock,
  Music,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Trophy,
  Undo2,
  Vibrate,
  Volume2,
  X,
} from 'lucide-react';
import { codeToFlag, COUNTRIES, CountryLanguage, INDIAN_LANGUAGES, IndianLanguage } from '../game/countries';
import { TranslationSet } from '../game/i18n';
import { getAchievementMetricValue } from '../game/storage';
import { ACHIEVEMENTS, DAILY_REWARD_TIERS, POWERUP_COSTS } from '../game/tileCatalog';
import {
  LevelMeta,
  PlayerProgress,
  PowerUpType,
  SettingsState,
} from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

/* ---------------- Shared Modal Shell ---------------- */

const ModalBackdrop: React.FC<{ children: React.ReactNode; onClose?: () => void }> = ({ children, onClose }) => (
  <div
    className="fixed inset-0 z-[90] flex items-center justify-center bg-[#041A15]/75 p-4 backdrop-blur-sm"
    onClick={(e) => {
      if (e.target === e.currentTarget && onClose) onClose();
    }}
  >
    <div className="animate-modal-in relative max-h-[88vh] w-full max-w-sm overflow-y-auto rounded-[28px] border-2 border-[#FDE68A]/55 bg-[#FFFDF7] p-6 text-[#1D2D27] shadow-[0_24px_50px_rgba(2,14,11,0.55)]">
      {children}
    </div>
  </div>
);

/* ---------------- Pause Modal ---------------- */

interface PauseModalProps {
  level: number;
  score: number;
  settings: SettingsState;
  strings: TranslationSet;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  onUpdateSettings: (patch: Partial<SettingsState>) => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  level,
  score,
  settings,
  strings,
  onResume,
  onRestart,
  onHome,
  onUpdateSettings,
}) => (
  <ModalBackdrop onClose={onResume}>
    <div className="text-center">
      <h2 className="font-display text-3xl font-bold text-[#0D4F43]">{strings.paused}</h2>
      <p className="mt-1 text-sm font-bold text-[#5A6E66] tabular-nums">
        {strings.level} {level} · {score.toLocaleString()} pts
      </p>
    </div>

    <div className="mt-5 grid grid-cols-3 gap-2">
      <ToggleChip
        active={settings.soundEnabled}
        label={strings.sfx}
        icon={<Volume2 className="h-5 w-5" />}
        onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
      />
      <ToggleChip
        active={settings.musicEnabled}
        label={strings.music}
        icon={<Music className="h-5 w-5" />}
        onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
      />
      <ToggleChip
        active={settings.hapticsEnabled}
        label={strings.vibrate}
        icon={<Vibrate className="h-5 w-5" />}
        onClick={() => onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
      />
    </div>

    <div className="mt-6 flex flex-col gap-3">
      <button
        onClick={onResume}
        className="btn-emerald-3d flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl font-display text-lg font-bold text-white"
      >
        <Play className="h-5 w-5 fill-white" />
        <span>{strings.resume}</span>
      </button>
      <button
        onClick={onRestart}
        className="btn-cream-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl font-display text-base font-bold text-[#0D4F43]"
      >
        <RotateCcw className="h-4 w-4" />
        <span>{strings.restartLevel} {level}</span>
      </button>
      <button
        onClick={onHome}
        className="btn-cream-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl font-display text-base font-bold text-[#5C4938]"
      >
        <Home className="h-4 w-4" />
        <span>{strings.homeScreen}</span>
      </button>
    </div>
  </ModalBackdrop>
);

const ToggleChip: React.FC<{ active: boolean; label: string; icon: React.ReactNode; onClick: () => void }> = ({
  active,
  label,
  icon,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 text-xs font-extrabold transition ${
      active
        ? 'border-[#10B981] bg-[#E8F8F2] text-[#047857]'
        : 'border-[#E2D9C7] bg-[#F5F0E6] text-[#7D7261]'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

/* ---------------- Level Complete Modal ---------------- */

interface LevelCompleteModalProps {
  meta: LevelMeta;
  levelScore: number;
  totalScore: number;
  bestScore: number;
  coinsEarned: number;
  elapsedSeconds: number;
  onNextLevel: () => void;
  onHome: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  meta,
  levelScore,
  totalScore,
  bestScore,
  coinsEarned,
  elapsedSeconds,
  onNextLevel,
  onHome,
}) => {
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = String(elapsedSeconds % 60).padStart(2, '0');
  const isNewBest = totalScore > 0 && totalScore >= bestScore;

  return (
    <ModalBackdrop>
      <div className="flex flex-col items-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#FDE047] via-[#FBBF24] to-[#EA580C] text-[#3B1F04] shadow-lg">
          <Trophy className="h-10 w-10" />
        </div>

        <h2 className="font-display mt-3 text-3xl font-bold text-[#0D4F43]">
          Level {meta.level} Cleared!
        </h2>
        <p className="mt-1 text-sm font-bold text-[#5A6E66]">
          {meta.layoutName} · {mins}:{secs}
        </p>

        {isNewBest && (
          <p className="mt-2 font-display text-sm font-bold text-[#D97706]">
            New Best Score!
          </p>
        )}

        <div className="mt-5 grid w-full grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#F2ECE0] p-3">
            <div className="text-[11px] font-bold text-[#6E604E]">Level Score</div>
            <div className="font-display text-xl font-bold text-[#0D4F43] tabular-nums">
              +{levelScore.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl bg-[#FEF3C7] p-3">
            <div className="text-[11px] font-bold text-[#92400E]">Coins Earned</div>
            <div className="font-display flex items-center justify-center gap-1 text-xl font-bold text-[#B45309] tabular-nums">
              <Coins className="h-4 w-4 text-[#F59E0B]" />
              +{coinsEarned}
            </div>
          </div>
        </div>

        <div className="mt-5 flex w-full flex-col gap-3">
          <button
            onClick={onNextLevel}
            className="btn-emerald-3d flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl font-display text-xl font-bold text-white"
          >
            <Play className="h-5 w-5 fill-white" />
            <span>Level {meta.level + 1}</span>
          </button>
          <button
            onClick={onHome}
            className="py-2 text-sm font-bold text-[#5C6F67] hover:text-[#0D4F43]"
          >
            Back to Home
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Game Over Modal ---------------- */

interface GameOverModalProps {
  level: number;
  score: number;
  tilesRemaining: number;
  revivesUsed: number;
  coins: number;
  onReviveCoins: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  level,
  score,
  tilesRemaining,
  revivesUsed,
  coins,
  onReviveCoins,
  onRestart,
  onHome,
}) => {
  const coinCost = 80;
  const canCoinRevive = coins >= coinCost;

  return (
    <ModalBackdrop>
      <div className="flex flex-col items-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#FB7185] to-[#BE123C] text-white shadow-lg">
          <Heart className="h-10 w-10" />
        </div>

        <h2 className="font-display mt-3 text-3xl font-bold text-[#881337]">
          Tray Full!
        </h2>
        <p className="mt-1 text-sm font-bold text-[#5A6E66] tabular-nums">
          Level {level} · {tilesRemaining} tiles left · {score.toLocaleString()} pts
        </p>

        <div className="mt-5 flex w-full flex-col gap-3">
          {revivesUsed < 2 && (
            <button
              onClick={onReviveCoins}
              disabled={!canCoinRevive}
              className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl font-display text-base font-bold transition ${
                canCoinRevive
                  ? 'btn-cream-3d text-[#0D4F43]'
                  : 'cursor-not-allowed bg-[#EAE2D3] text-[#8E8271]'
              }`}
            >
              <Coins className="h-4 w-4 text-[#F59E0B]" />
              <span>Rescue 3 Tiles · {coinCost} Coins</span>
            </button>
          )}

          <button
            onClick={onRestart}
            className="btn-rose-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl font-display text-base font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restart Level {level}</span>
          </button>

          <button
            onClick={onHome}
            className="py-2 text-sm font-bold text-[#5C6F67] hover:text-[#0D4F43]"
          >
            Home Screen
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Daily Rewards Modal ---------------- */

interface DailyRewardsModalProps {
  effectiveStreakDay: number;
  canClaim: boolean;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyRewardsModal: React.FC<DailyRewardsModalProps> = ({
  effectiveStreakDay,
  canClaim,
  onClaim,
  onClose,
}) => {
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0D4F43]">Daily Rewards</h2>
          <p className="text-xs font-bold text-[#61746C]">
            Come back daily for bigger streaks and free boosters
          </p>
        </div>
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE7D6] text-[#5C4938]"
          aria-label="Close daily rewards"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {DAILY_REWARD_TIERS.slice(0, 6).map((tier, idx) => {
          const isClaimed = !canClaim ? idx < effectiveStreakDay : idx < effectiveStreakDay;
          const isCurrent = canClaim && idx === effectiveStreakDay;
          return (
            <div
              key={tier.day}
              className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition ${
                isCurrent
                  ? 'border-[#F59E0B] bg-[#FEF3C7] shadow-md'
                  : isClaimed
                  ? 'border-[#10B981]/50 bg-[#E6F7F0] opacity-85'
                  : 'border-[#E6DDD0] bg-[#F7F3EA]'
              }`}
            >
              <span className="text-[10px] font-extrabold text-[#6E604E]">{tier.label}</span>
              <div className="my-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
                {isClaimed ? (
                  <Check className="h-5 w-5 text-[#10B981]" />
                ) : (
                  <Coins className="h-5 w-5 text-[#F59E0B]" />
                )}
              </div>
              <span className="font-display text-sm font-bold text-[#0D4F43] tabular-nums">
                +{tier.coins}
              </span>
              {(tier.hints || tier.undos || tier.shuffles) && (
                <span className="mt-0.5 text-[10px] font-bold text-[#B45309]">
                  {tier.hints ? `+${tier.hints} Hint` : tier.shuffles ? `+${tier.shuffles} Shuffle` : `+${tier.undos} Undo`}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Day 7 Jackpot Card */}
      {(() => {
        const tier = DAILY_REWARD_TIERS[6];
        const isCurrent = canClaim && effectiveStreakDay === 6;
        const isClaimed = !canClaim && effectiveStreakDay === 7;
        return (
          <div
            className={`mt-2.5 flex items-center justify-between rounded-2xl border-2 px-4 py-3 ${
              isCurrent
                ? 'border-[#F59E0B] bg-gradient-to-r from-[#FEF3C7] to-[#FDE68A]'
                : isClaimed
                ? 'border-[#10B981]/50 bg-[#E6F7F0]'
                : 'border-[#E6DDD0] bg-[#F7F3EA]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F59E0B] text-white shadow">
                <Gift className="h-6 w-6" />
              </div>
              <div>
                <div className="font-display text-base font-bold text-[#0D4F43]">Day 7 Grand Gift</div>
                <div className="text-xs font-bold text-[#7C5A22]">+250 Coins · +2 Hints · +1 Shuffle · +1 Undo</div>
              </div>
            </div>
            {isClaimed && <Check className="h-6 w-6 text-[#10B981]" />}
          </div>
        );
      })()}

      <div className="mt-5 flex flex-col gap-2.5">
        {canClaim ? (
          <button
            onClick={onClaim}
            className="btn-emerald-3d flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl font-display text-lg font-bold text-white"
          >
            <Sparkles className="h-5 w-5" />
            <span>Claim Day {(effectiveStreakDay % 7) + 1} Reward</span>
          </button>
        ) : (
          <div className="rounded-2xl bg-[#E8F5F0] py-3 text-center text-sm font-bold text-[#047857]">
            Today's reward claimed! Come back tomorrow.
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Achievements Modal ---------------- */

interface AchievementsModalProps {
  progress: PlayerProgress;
  onClaimAchievement: (id: string) => void;
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  progress,
  onClaimAchievement,
  onClose,
}) => (
  <ModalBackdrop onClose={onClose}>
    <div className="flex items-center justify-between">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0D4F43]">Achievements</h2>
        <p className="text-xs font-bold text-[#61746C] tabular-nums">
          {progress.claimedAchievements.length} / {ACHIEVEMENTS.length} claimed
        </p>
      </div>
      <button
        onClick={onClose}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE7D6] text-[#5C4938]"
        aria-label="Close achievements"
      >
        <X className="h-5 w-5" />
      </button>
    </div>

    <div className="mt-4 flex flex-col gap-2.5">
      {ACHIEVEMENTS.map((ach) => {
        const value = getAchievementMetricValue(progress, ach.metric);
        const pct = Math.min(100, Math.round((value / ach.target) * 100));
        const claimed = progress.claimedAchievements.includes(ach.id);
        const ready = !claimed && value >= ach.target;

        return (
          <div
            key={ach.id}
            className={`rounded-2xl border p-3 ${
              ready
                ? 'border-[#F59E0B] bg-[#FFFBEB]'
                : claimed
                ? 'border-[#10B981]/30 bg-[#EEF9F4]'
                : 'border-[#E6DDD0] bg-[#F8F4EC]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    claimed ? 'bg-[#10B981] text-white' : ready ? 'bg-[#F59E0B] text-white' : 'bg-[#E5DCCB] text-[#6E604E]'
                  }`}
                >
                  {claimed ? <Check className="h-5 w-5" /> : <Award className="h-5 w-5" />}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-bold text-[#0D4F43]">{ach.title}</div>
                  <div className="truncate text-xs font-semibold text-[#5E7068]">{ach.description}</div>
                </div>
              </div>

              {ready ? (
                <button
                  onClick={() => onClaimAchievement(ach.id)}
                  className="btn-amber-3d shrink-0 rounded-xl px-3 py-1.5 font-display text-xs font-bold text-[#3B1F04] whitespace-nowrap"
                >
                  +{ach.coinReward}
                </button>
              ) : (
                <span className="shrink-0 text-xs font-extrabold text-[#7D6E59] tabular-nums whitespace-nowrap">
                  {claimed ? 'Claimed' : `${Math.min(value, ach.target)}/${ach.target}`}
                </span>
              )}
            </div>

            {!claimed && (
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6DDD0]">
                <div
                  className={`h-full rounded-full transition-all ${ready ? 'bg-[#F59E0B]' : 'bg-[#10B981]'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  </ModalBackdrop>
);

/* ---------------- Settings Modal ---------------- */

interface SettingsModalProps {
  settings: SettingsState;
  country: CountryLanguage;
  indianLang?: IndianLanguage;
  strings: TranslationSet;
  currentLevel: number;
  bestScore: number;
  levelsCompleted: number;
  onUpdateSettings: (patch: Partial<SettingsState>) => void;
  onOpenLanguage: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  country,
  indianLang,
  strings,
  currentLevel,
  bestScore,
  levelsCompleted,
  onUpdateSettings,
  onOpenLanguage,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = React.useState(false);

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-[#0D4F43]">{strings.settings}</h2>
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE7D6] text-[#5C4938]"
          aria-label="Close settings"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        <button
          onClick={onOpenLanguage}
          className="flex min-h-[54px] w-full items-center justify-between gap-2 rounded-2xl bg-[#E8F5F0] px-4 py-2.5 text-left transition hover:bg-[#D5EEE4]"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="text-2xl leading-none shrink-0" role="img" aria-label={country.country}>
              {codeToFlag(country.code)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-[#0D4F43]">{strings.languageCountry}</span>
              <span className="block truncate text-xs font-semibold text-[#3C6A5F]">
                {indianLang
                  ? `India · ${indianLang.nativeName} (${indianLang.englishName})`
                  : `${country.country} · ${country.langName}`}
              </span>
            </span>
          </span>
          <span className="shrink-0 font-display text-xs font-bold text-[#047857] tabular-nums">
            {indianLang ? `${INDIAN_LANGUAGES.length}+` : COUNTRIES.length}
          </span>
        </button>

        <SettingsToggleRow
          icon={<Volume2 className="h-5 w-5 text-[#0D4F43]" />}
          label={strings.soundEffects}
          enabled={settings.soundEnabled}
          onToggle={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
        />
        <SettingsToggleRow
          icon={<Music className="h-5 w-5 text-[#0D4F43]" />}
          label={strings.backgroundMusic}
          enabled={settings.musicEnabled}
          onToggle={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
        />
        <SettingsToggleRow
          icon={<Vibrate className="h-5 w-5 text-[#0D4F43]" />}
          label={strings.vibrationHaptics}
          enabled={settings.hapticsEnabled}
          onToggle={() => onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
        />
        <PWAInstallButton variant="row" />
      </div>

      {/* Local save stats */}
      <div className="mt-4 rounded-2xl bg-[#F4EFE4] p-3.5 text-xs text-[#4C5E56]">
        <div className="flex items-center justify-between font-bold text-[#0D4F43]">
          <span>{strings.currentLevel} {currentLevel}</span>
          <span className="tabular-nums">{levelsCompleted} {strings.cleared} · {strings.best} {bestScore.toLocaleString()}</span>
        </div>
      </div>

      <div className="mt-4">
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="w-full min-h-[44px] rounded-2xl text-xs font-extrabold text-[#B91C1C] transition hover:bg-[#FEE2E2]"
          >
            Reset Progress (Level {currentLevel} → 1)
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setConfirmReset(false)}
              className="btn-cream-3d flex-1 min-h-[44px] rounded-2xl text-xs font-bold text-[#0D4F43]"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setConfirmReset(false);
                onResetProgress();
              }}
              className="btn-rose-3d flex-1 min-h-[44px] rounded-2xl text-xs font-bold text-white"
            >
              Confirm Reset
            </button>
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
};

const SettingsToggleRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  enabled: boolean;
  onToggle: () => void;
}> = ({ icon, label, enabled, onToggle }) => (
  <button
    onClick={onToggle}
    className="flex min-h-[52px] w-full items-center justify-between rounded-2xl bg-[#F5F0E6] px-4 py-2.5 text-left transition hover:bg-[#ECE4D4]"
  >
    <span className="flex items-center gap-3 text-sm font-bold text-[#1D2D27]">
      {icon}
      <span>{label}</span>
    </span>
    <span
      className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${
        enabled ? 'bg-[#10B981] justify-end' : 'bg-[#C8BFA8] justify-start'
      }`}
    >
      <span className="h-5 w-5 rounded-full bg-white shadow" />
    </span>
  </button>
);

/* ---------------- Refill Power-Up Modal ---------------- */

interface RefillPowerUpModalProps {
  type: PowerUpType;
  coins: number;
  onBuyCoins: (type: PowerUpType) => void;
  onClose: () => void;
}

export const RefillPowerUpModal: React.FC<RefillPowerUpModalProps> = ({
  type,
  coins,
  onBuyCoins,
  onClose,
}) => {
  const cost = POWERUP_COSTS[type];
  const label = type === 'hint' ? 'Hint' : type === 'shuffle' ? 'Shuffle' : 'Undo';
  const Icon = type === 'hint' ? Lightbulb : type === 'shuffle' ? Shuffle : Undo2;
  const canAfford = coins >= cost;

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-[#0D4F43]">More {label}s</h2>
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE7D6] text-[#5C4938]"
          aria-label="Close refill popup"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="my-5 flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#D97706] shadow">
          <Icon className="h-8 w-8" />
        </div>
        <p className="mt-3 text-sm font-semibold text-[#4D6158]">
          Out of {label}s! Use your coins to get another {label}.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          onClick={() => onBuyCoins(type)}
          disabled={!canAfford}
          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl font-display text-base font-bold transition ${
            canAfford
              ? 'btn-emerald-3d text-white'
              : 'cursor-not-allowed bg-[#EAE2D3] text-[#8E8271]'
          }`}
        >
          <Coins className="h-4 w-4 shrink-0" />
          <span>Buy +1 {label} · {cost} Coins</span>
        </button>
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- Unlimited Levels Modal ---------------- */

interface LevelsModalProps {
  currentLevel: number;
  totalLevelsCompleted: number;
  strings: TranslationSet;
  onSelectLevel: (level: number) => void;
  onClose: () => void;
}

export const LevelsModal: React.FC<LevelsModalProps> = ({
  currentLevel,
  totalLevelsCompleted,
  strings,
  onSelectLevel,
  onClose,
}) => {
  const initialMax = Math.max(30, Math.ceil((currentLevel + 15) / 30) * 30);
  const [maxShown, setMaxShown] = React.useState(initialMax);

  const levels = React.useMemo(() => {
    return Array.from({ length: maxShown }, (_, i) => i + 1);
  }, [maxShown]);

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0D4F43]">{strings.allLevels}</h2>
          <p className="text-xs font-bold text-[#61746C] tabular-nums">
            {totalLevelsCompleted} {strings.cleared} · {strings.level} {currentLevel} · {strings.unlimited}
          </p>
        </div>
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE7D6] text-[#5C4938]"
          aria-label="Close levels"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2">
        {levels.map((lvl) => {
          const isCompleted = lvl < currentLevel;
          const isCurrent = lvl === currentLevel;
          const isLocked = lvl > currentLevel;

          return (
            <button
              key={lvl}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectLevel(lvl)}
              aria-label={
                isCompleted
                  ? `Play Level ${lvl} (completed)`
                  : isCurrent
                  ? `Play Level ${lvl} (current)`
                  : `Level ${lvl} (locked)`
              }
              className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border-2 font-display text-base font-bold tabular-nums transition ${
                isCurrent
                  ? 'border-[#D97706] bg-gradient-to-b from-[#FDE68A] to-[#FBBF24] text-[#3B1F04] shadow-md active:scale-95'
                  : isCompleted
                  ? 'border-[#10B981] bg-[#E6F7F0] text-[#047857] hover:bg-[#D1F2E4] active:scale-95'
                  : 'cursor-not-allowed border-[#E6DDD0] bg-[#F5F1E8] text-[#9A8E7E]'
              }`}
            >
              <span>{lvl}</span>
              {isCompleted && (
                <Check className="absolute bottom-1 right-1 h-3 w-3 text-[#059669]" strokeWidth={3} />
              )}
              {isLocked && (
                <Lock className="absolute bottom-1 right-1 h-2.5 w-2.5 text-[#ABA090]" />
              )}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => setMaxShown((prev) => prev + 30)}
        className="btn-cream-3d mt-4 flex min-h-[46px] w-full items-center justify-center rounded-2xl font-display text-sm font-bold text-[#0D4F43]"
      >
        {strings.showMoreLevels}
      </button>
    </ModalBackdrop>
  );
};

/* ---------------- India & 199 World Languages Modal ---------------- */

interface LanguageModalProps {
  selectedCode: string;
  selectedIndianLangCode?: string;
  strings: TranslationSet;
  onSelectCountry: (country: CountryLanguage) => void;
  onSelectIndianLang: (lang: IndianLanguage) => void;
  onClose: () => void;
}

const INDIA_GROUPS: Array<{ key: IndianLanguage['group']; title: string }> = [
  { key: 'Popular', title: 'Popular in India' },
  { key: 'Official', title: '22 Official Languages' },
  { key: 'Regional', title: 'Regional & Spoken Languages' },
];

export const LanguageModal: React.FC<LanguageModalProps> = ({
  selectedCode,
  selectedIndianLangCode,
  strings,
  onSelectCountry,
  onSelectIndianLang,
  onClose,
}) => {
  const [tab, setTab] = React.useState<'india' | 'world'>(
    selectedCode === 'IN' ? 'india' : 'world'
  );
  const [query, setQuery] = React.useState('');

  const activeIndianCode =
    selectedCode === 'IN' ? selectedIndianLangCode ?? 'hi' : undefined;

  const filteredIndia = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDIAN_LANGUAGES;
    return INDIAN_LANGUAGES.filter(
      (l) =>
        l.nativeName.toLowerCase().includes(q) ||
        l.englishName.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.shortCode.toLowerCase().includes(q) ||
        l.langCode.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredCountries = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.country.toLowerCase().includes(q) ||
        c.langName.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.langCode.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0D4F43]">{strings.languageCountry}</h2>
          <p className="text-xs font-bold text-[#61746C] tabular-nums">
            {tab === 'india'
              ? `${INDIAN_LANGUAGES.length} Indian Languages · ${filteredIndia.length} shown`
              : `${COUNTRIES.length} Countries · ${filteredCountries.length} shown`}
          </p>
        </div>
        <button
          onClick={onClose}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFE7D6] text-[#5C4938]"
          aria-label="Close languages"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Tab Switcher: India Languages vs World 199 Countries */}
      <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#EFE8DA] p-1">
        <button
          type="button"
          onClick={() => setTab('india')}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 font-display text-xs font-bold transition whitespace-nowrap ${
            tab === 'india'
              ? 'bg-[#0D4F43] text-[#FEF3C7] shadow-sm'
              : 'text-[#4B5E56] hover:bg-[#E5DCC9]'
          }`}
        >
          <span role="img" aria-label="India">🇮🇳</span>
          <span>India ({INDIAN_LANGUAGES.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('world')}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 font-display text-xs font-bold transition whitespace-nowrap ${
            tab === 'world'
              ? 'bg-[#0D4F43] text-[#FEF3C7] shadow-sm'
              : 'text-[#4B5E56] hover:bg-[#E5DCC9]'
          }`}
        >
          <span role="img" aria-label="World">🌍</span>
          <span>World ({COUNTRIES.length})</span>
        </button>
      </div>

      {/* Real-time search box */}
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A6B57]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            tab === 'india'
              ? 'Search Hindi, Bhojpuri, Marathi, UP, Bihar...'
              : strings.searchLanguage
          }
          className="w-full min-h-[44px] rounded-2xl border border-[#DFD5C3] bg-[#F8F4EC] py-2 pl-9 pr-3 text-sm font-semibold text-[#1D2D27] placeholder-[#8E8271] outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/25"
        />
      </div>

      {/* Scrollable list */}
      <div className="mt-3 flex max-h-[50vh] flex-col gap-1.5 overflow-y-auto pr-1">
        {tab === 'india' ? (
          <>
            {INDIA_GROUPS.map(({ key, title }) => {
              const items = filteredIndia.filter((l) => l.group === key);
              if (items.length === 0) return null;
              return (
                <div key={key} className="flex flex-col gap-1.5">
                  <div className="px-1 pt-2 pb-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#6E604E]">
                    {title} ({items.length})
                  </div>
                  {items.map((lang) => {
                    const active = lang.langCode === activeIndianCode;
                    return (
                      <button
                        key={lang.langCode}
                        type="button"
                        onClick={() => onSelectIndianLang(lang)}
                        className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2 text-left transition ${
                          active
                            ? 'border-[#10B981] bg-[#E6F7F0] text-[#047857]'
                            : 'border-transparent bg-[#F6F2EA] text-[#1D2D27] hover:bg-[#ECE5D7]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="text-xl leading-none shrink-0" role="img" aria-label="India">
                            🇮🇳
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate font-display text-sm font-bold text-[#0D4F43]">
                                {lang.nativeName}
                              </span>
                              <span className="shrink-0 text-[10px] font-extrabold text-[#7D6E59]">
                                {lang.englishName}
                              </span>
                            </div>
                            <div className="truncate text-xs font-semibold text-[#5A6E66]">
                              {lang.region}
                            </div>
                          </div>
                        </div>
                        {active ? (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-white">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                        ) : (
                          <span className="shrink-0 text-[10px] font-extrabold text-[#8E8271]">
                            {lang.shortCode}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}

            {filteredIndia.length === 0 && (
              <div className="py-8 text-center text-sm font-bold text-[#7A6B57]">
                No Indian language matched "{query}"
              </div>
            )}
          </>
        ) : (
          <>
            {filteredCountries.map((item) => {
              const active = item.code === selectedCode && !activeIndianCode;
              const isSelectedCountry = item.code === selectedCode;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onSelectCountry(item)}
                  className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2 text-left transition ${
                    active || isSelectedCountry
                      ? 'border-[#10B981] bg-[#E6F7F0] text-[#047857]'
                      : 'border-transparent bg-[#F6F2EA] text-[#1D2D27] hover:bg-[#ECE5D7]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="text-2xl leading-none shrink-0" role="img" aria-label={item.country}>
                      {codeToFlag(item.code)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-display text-sm font-bold text-[#0D4F43]">
                          {item.country}
                        </span>
                        <span className="shrink-0 text-[10px] font-extrabold text-[#7D6E59]">
                          {item.code}
                        </span>
                      </div>
                      <div className="truncate text-xs font-semibold text-[#5A6E66]">
                        {item.langName}
                      </div>
                    </div>
                  </div>
                  {(active || isSelectedCountry) && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}

            {filteredCountries.length === 0 && (
              <div className="py-8 text-center text-sm font-bold text-[#7A6B57]">
                No countries matched "{query}"
              </div>
            )}
          </>
        )}
      </div>
    </ModalBackdrop>
  );
};
