import React from 'react';
import {
  Award,
  Coins,
  Gift,
  LayoutGrid,
  Play,
  Settings,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { codeToFlag, CountryLanguage, IndianLanguage } from '../game/countries';
import { TranslationSet } from '../game/i18n';
import { PlayerProgress } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

const HOME_EMBLEM = '/src/assets/images/oodo_home_emblem_1797857652791.jpg';
const PORTRAIT_BG = '/src/assets/images/game_bg_garden_1797857650226.jpg';

interface HomeScreenProps {
  progress: PlayerProgress;
  country: CountryLanguage;
  indianLang?: IndianLanguage;
  strings: TranslationSet;
  dailyClaimable: boolean;
  claimableAchievements: number;
  hasSavedGame: boolean;
  onPlay: () => void;
  onOpenLevels: () => void;
  onOpenLanguage: () => void;
  onOpenDaily: () => void;
  onOpenAchievements: () => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  country,
  indianLang,
  strings,
  dailyClaimable,
  claimableAchievements,
  hasSavedGame,
  onPlay,
  onOpenLevels,
  onOpenLanguage,
  onOpenDaily,
  onOpenAchievements,
  onOpenSettings,
  onToggleMute,
}) => {
  const isMuted = !progress.settings.soundEnabled && !progress.settings.musicEnabled;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0D4F43] text-white">
      {/* Lush painted garden backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={PORTRAIT_BG}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-55 lg:opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#08382F]/85 via-[#0D4F43]/72 to-[#062720]/92" />
      </div>

      {/* Clean Top Bar */}
      <header className="pt-safe relative z-20 flex w-full shrink-0 items-center justify-between gap-2 px-4 pb-2 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-2xl bg-[#062922]/75 px-3 py-2 border border-[#FBBF24]/30 backdrop-blur-sm">
            <Coins className="h-4 w-4 text-[#FBBF24] shrink-0" />
            <span className="font-display text-sm font-bold text-[#FEF3C7] tabular-nums">
              {progress.coins.toLocaleString()}
            </span>
          </div>

          <button
            onClick={onOpenLanguage}
            className="flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#062922]/80 px-3 py-1.5 text-white border border-white/20 backdrop-blur-sm transition hover:bg-[#0B4338] active:scale-95"
            aria-label={`${strings.languageCountry}: ${indianLang ? `India ${indianLang.englishName}` : country.country}`}
          >
            <span className="text-xl leading-none" role="img" aria-label={country.country}>
              {codeToFlag(country.code)}
            </span>
            <span className="font-display text-xs font-bold tracking-wide text-[#FEF3C7]">
              {indianLang ? indianLang.shortCode : country.code}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleMute}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#062922]/75 text-white border border-white/15 transition hover:bg-[#0B4338] active:scale-95"
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? <VolumeX className="h-5 w-5 text-[#FDA4AF]" /> : <Volume2 className="h-5 w-5 text-[#6EE7B7]" />}
          </button>
          <button
            onClick={onOpenSettings}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#062922]/75 text-white border border-white/15 transition hover:bg-[#0B4338] active:scale-95"
            aria-label={strings.settings}
          >
            <Settings className="h-5 w-5 text-[#FEF3C7]" />
          </button>
        </div>
      </header>

      {/* Main Centered Hero */}
      <main className="pb-safe relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-2 text-center">
        {/* Handcrafted Emblem */}
        <div className="animate-float-gentle relative mb-3 h-40 w-40 overflow-hidden rounded-[2.2rem] border-[3px] border-[#FCD34D]/65 bg-[#0E4F44] shadow-[0_18px_40px_rgba(3,20,16,0.55)] sm:h-44 sm:w-44">
          <img
            src={HOME_EMBLEM}
            alt="OODO Triple Match stacked ceramic tiles"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Title */}
        <h1 className="font-display text-[clamp(2.25rem,8vw,3.15rem)] leading-[1.04] font-bold tracking-tight text-[#FFFDF5] drop-shadow-[0_4px_12px_rgba(4,26,21,0.5)]">
          OODO
          <span className="block bg-gradient-to-b from-[#FDE68A] via-[#FBBF24] to-[#F59E0B] bg-clip-text text-transparent">
            Triple Match
          </span>
        </h1>

        {/* Clean Unboxed Stats Line */}
        <div className="mt-2.5 flex items-center justify-center gap-3 text-sm font-bold text-[#CBECE2] tabular-nums">
          <span>{strings.level} {progress.level}</span>
          <span aria-hidden="true" className="text-[#6EE7B7]">·</span>
          <span className="inline-flex items-center gap-1">
            <Trophy className="h-3.5 w-3.5 text-[#FBBF24]" />
            {strings.best} {progress.bestScore.toLocaleString()}
          </span>
        </div>

        {/* Primary Play Action */}
        <div className="mt-6 flex w-full flex-col gap-3">
          <button
            onClick={onPlay}
            className="btn-amber-3d flex min-h-[60px] w-full items-center justify-center gap-3 rounded-3xl px-6 py-3 font-display text-2xl font-bold text-[#3B1F04] transition hover:brightness-105 whitespace-nowrap"
          >
            <Play className="h-6 w-6 fill-[#3B1F04] shrink-0" />
            <span className="truncate">
              {hasSavedGame
                ? `${strings.continueLevel} ${progress.savedGame?.level ?? progress.level}`
                : `${strings.playLevel} ${progress.level}`}
            </span>
          </button>

          <button
            onClick={onOpenLevels}
            className="btn-cream-3d flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 font-display text-base font-bold text-[#0D4F43] transition hover:brightness-105 whitespace-nowrap"
          >
            <LayoutGrid className="h-5 w-5 text-[#10B981] shrink-0" />
            <span className="tabular-nums">
              {strings.levels} · {progress.totalLevelsCompleted} {strings.cleared}
            </span>
          </button>
        </div>

        {/* Secondary Actions Grid */}
        <div className="mt-5 grid w-full grid-cols-2 gap-3">
          <button
            onClick={onOpenDaily}
            className="btn-cream-3d relative flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 font-display text-sm sm:text-base font-bold text-[#0D4F43] transition hover:brightness-105 whitespace-nowrap"
          >
            <Gift className="h-5 w-5 text-[#E11D48] shrink-0" />
            <span className="truncate">{strings.dailyRewards}</span>
            {dailyClaimable && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E11D48] px-1.5 text-[10px] font-extrabold text-white ring-2 ring-[#0D4F43]">
                1
              </span>
            )}
          </button>

          <button
            onClick={onOpenAchievements}
            className="btn-cream-3d relative flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 font-display text-sm sm:text-base font-bold text-[#0D4F43] transition hover:brightness-105 whitespace-nowrap"
          >
            <Award className="h-5 w-5 text-[#D97706] shrink-0" />
            <span className="truncate">{strings.achievements}</span>
            {claimableAchievements > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#10B981] px-1.5 text-[10px] font-extrabold text-white ring-2 ring-[#0D4F43]">
                {claimableAchievements}
              </span>
            )}
          </button>
        </div>

        {/* In-App PWA Install Prompt (auto-hides if installed) */}
        <div className="mt-4 flex items-center justify-center">
          <PWAInstallButton variant="hero" />
        </div>
      </main>
    </div>
  );
};
