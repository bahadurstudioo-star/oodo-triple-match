/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AchievementsModal,
  DailyRewardsModal,
  GameOverModal,
  LanguageModal,
  LevelCompleteModal,
  LevelsModal,
  PauseModal,
  RefillPowerUpModal,
  SettingsModal,
} from './components/GameModals';
import { GameScreen } from './components/GameScreen';
import { HomeScreen } from './components/HomeScreen';
import { codeToFlag, getCountryByCode, getIndianLanguageByCode } from './game/countries';
import { getStrings } from './game/i18n';
import {
  generateLevel,
  rescueTrayTilesToBoard,
  smartShuffleBoard,
} from './game/levelGenerator';
import { soundEngine } from './game/soundEngine';
import {
  canClaimDailyReward,
  countClaimableAchievements,
  createDefaultProgress,
  getEffectiveStreakDay,
  getTodayKey,
  loadProgress,
  saveProgress,
} from './game/storage';
import { ACHIEVEMENTS, DAILY_REWARD_TIERS, POWERUP_COSTS } from './game/tileCatalog';
import {
  BoardTile,
  LevelMeta,
  ModalType,
  PlayerProgress,
  PowerUpType,
  ScreenType,
  SettingsState,
  TrayTile,
  UndoEntry,
} from './game/types';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<ScreenType>('HOME');
  const [modal, setModal] = useState<ModalType>(null);

  // Active gameplay state
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [levelMeta, setLevelMeta] = useState<LevelMeta>(() => generateLevel(1).meta);
  const [board, setBoard] = useState<BoardTile[]>([]);
  const [tray, setTray] = useState<TrayTile[]>([]);
  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [levelScore, setLevelScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [modalElapsedSeconds, setModalElapsedSeconds] = useState(0);
  const [revivesUsed, setRevivesUsed] = useState(0);
  const [seedOffset, setSeedOffset] = useState(0);
  const [hintIds, setHintIds] = useState<string[]>([]);
  const [shuffleAnimKey, setShuffleAnimKey] = useState(0);
  const [refillTarget, setRefillTarget] = useState<PowerUpType>('hint');
  const [lastLevelCoins, setLastLevelCoins] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const elapsedSecondsRef = useRef(0);
  const lastMatchTimeRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const latestProgressRef = useRef<PlayerProgress>(progress);
  const levelCompletedOnceRef = useRef(false);

  useEffect(() => {
    latestProgressRef.current = progress;
  }, [progress]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Sync audio settings with Web Audio engine
  useEffect(() => {
    soundEngine.configure(progress.settings);
  }, [progress.settings]);

  // Debounce localStorage writes so rapid tile taps never stutter the main thread
  useEffect(() => {
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      saveProgress(latestProgressRef.current);
    }, 450);
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [progress]);

  // Flush unsaved progress immediately when app backgrounds or closes
  useEffect(() => {
    const flush = () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      saveProgress(latestProgressRef.current);
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
      flush();
    };
  }, []);

  // Listen for smart hint selections emitted from GameScreen
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string[]>).detail;
      if (Array.isArray(detail)) {
        setHintIds(detail);
      }
    };
    window.addEventListener('oodo-set-hint', handler);
    return () => window.removeEventListener('oodo-set-hint', handler);
  }, []);

  // Active level timer kept in a ref so ticking never causes full-board re-renders or storage writes
  useEffect(() => {
    if (screen !== 'PLAYING' || modal !== null) return;
    const id = window.setInterval(() => {
      elapsedSecondsRef.current += 1;
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, modal]);

  // Auto-save active board snapshot only when board/tray/state actually changes
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (levelCompletedOnceRef.current) return;
    if (board.length === 0 && tray.length === 0) return;

    setProgress((prev) => ({
      ...prev,
      savedGame: {
        level: activeLevel,
        meta: levelMeta,
        board,
        tray: tray.map((t) => ({ ...t, matching: false })),
        undoStack,
        levelScore,
        combo,
        elapsedSeconds: elapsedSecondsRef.current,
        revivesUsed,
        seedOffset,
        updatedAt: Date.now(),
      },
    }));
  }, [
    screen,
    activeLevel,
    levelMeta,
    board,
    tray,
    undoStack,
    levelScore,
    combo,
    revivesUsed,
    seedOffset,
  ]);

  const startNewLevel = useCallback((lvl: number, extraSeed = 0) => {
    levelCompletedOnceRef.current = false;
    const { board: newBoard, meta } = generateLevel(lvl, extraSeed);
    elapsedSecondsRef.current = 0;
    setModalElapsedSeconds(0);
    setActiveLevel(lvl);
    setLevelMeta(meta);
    setBoard(newBoard);
    setTray([]);
    setUndoStack([]);
    setLevelScore(0);
    setCombo(0);
    setRevivesUsed(0);
    setSeedOffset(extraSeed);
    setHintIds([]);
    setModal(null);
    setScreen('PLAYING');
    lastMatchTimeRef.current = 0;
  }, []);

  const handlePlay = () => {
    soundEngine.unlock();
    soundEngine.playButton();

    if (progress.savedGame && (progress.savedGame.board.length > 0 || progress.savedGame.tray.length > 0)) {
      const sg = progress.savedGame;
      levelCompletedOnceRef.current = false;
      elapsedSecondsRef.current = sg.elapsedSeconds ?? 0;
      setModalElapsedSeconds(sg.elapsedSeconds ?? 0);
      setActiveLevel(sg.level);
      setLevelMeta(sg.meta);
      setBoard(sg.board);
      setTray(sg.tray.filter((t) => !t.matching));
      setUndoStack(sg.undoStack ?? []);
      setLevelScore(sg.levelScore ?? 0);
      setCombo(sg.combo ?? 0);
      setRevivesUsed(sg.revivesUsed ?? 0);
      setSeedOffset(sg.seedOffset ?? 0);
      setHintIds([]);
      setModal(null);
      setScreen('PLAYING');
      lastMatchTimeRef.current = 0;
    } else {
      startNewLevel(progress.level, 0);
    }
  };

  const handleRestartLevel = () => {
    soundEngine.unlock();
    soundEngine.playButton();
    startNewLevel(activeLevel, seedOffset + 1);
  };

  const handleBoardStateChange = useCallback(
    (nextBoard: BoardTile[], nextTray: TrayTile[], pushedUndo?: BoardTile, removedUndoIds?: string[]) => {
      setBoard(nextBoard);
      setTray(nextTray);
      if (pushedUndo) {
        setUndoStack((prev) => [...prev, { tile: pushedUndo }]);
      } else if (removedUndoIds && removedUndoIds.length > 0) {
        const dropSet = new Set(removedUndoIds);
        setUndoStack((prev) => prev.filter((u) => !dropSet.has(u.tile.id)));
      }
    },
    []
  );

  const handleMatchCleared = useCallback(
    (_count: number, nextCombo: number, points: number, coinsEarned: number) => {
      setCombo(nextCombo);
      setLevelScore((prev) => prev + points);
      setProgress((prev) => {
        const nextScore = prev.score + points;
        return {
          ...prev,
          score: nextScore,
          bestScore: Math.max(prev.bestScore, nextScore),
          coins: prev.coins + coinsEarned,
          totalMatches: prev.totalMatches + 1,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
        };
      });
    },
    []
  );

  const handleLevelComplete = useCallback(() => {
    if (levelCompletedOnceRef.current) return;
    levelCompletedOnceRef.current = true;

    const clearBonusCoins = 25 + Math.min(75, activeLevel * 5);
    const clearBonusPoints = 100 + activeLevel * 10;
    setLastLevelCoins(clearBonusCoins);
    setModalElapsedSeconds(elapsedSecondsRef.current);

    setLevelScore((prev) => prev + clearBonusPoints);
    setProgress((prev) => {
      const nextScore = prev.score + clearBonusPoints;
      return {
        ...prev,
        level: Math.max(prev.level, activeLevel + 1),
        score: nextScore,
        bestScore: Math.max(prev.bestScore, nextScore),
        coins: prev.coins + clearBonusCoins,
        totalLevelsCompleted: prev.totalLevelsCompleted + 1,
        savedGame: null,
      };
    });

    setModal('LEVEL_COMPLETE');
  }, [activeLevel]);

  const handleNextLevel = () => {
    soundEngine.playButton();
    const completed = activeLevel;
    setModal(null);
    startNewLevel(completed + 1, 0);
  };

  const handleGameOver = useCallback(() => {
    setModal('GAME_OVER');
  }, []);

  const handleUsePowerUp = useCallback(
    (type: PowerUpType) => {
      if (type === 'hint') {
        setProgress((prev) => ({
          ...prev,
          hints: Math.max(0, prev.hints - 1),
          powerUpsUsed: prev.powerUpsUsed + 1,
        }));
      } else if (type === 'shuffle') {
        setBoard((prev) => smartShuffleBoard(prev, tray));
        setHintIds([]);
        setShuffleAnimKey((k) => k + 1);
        setProgress((prev) => ({
          ...prev,
          shuffles: Math.max(0, prev.shuffles - 1),
          powerUpsUsed: prev.powerUpsUsed + 1,
        }));
        showToast('Board shuffled!');
      } else if (type === 'undo') {
        setUndoStack((prevStack) => {
          if (prevStack.length === 0) return prevStack;
          const last = prevStack[prevStack.length - 1];
          setTray((prevTray) => {
            const idx = prevTray.findIndex((t) => t.id === last.tile.id && !t.matching);
            if (idx === -1) return prevTray;
            setBoard((prevBoard) => {
              if (prevBoard.some((b) => b.id === last.tile.id)) return prevBoard;
              const next = [...prevBoard, last.tile];
              next.sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
              return next;
            });
            return [...prevTray.slice(0, idx), ...prevTray.slice(idx + 1)];
          });
          setProgress((prev) => ({
            ...prev,
            undos: Math.max(0, prev.undos - 1),
            powerUpsUsed: prev.powerUpsUsed + 1,
          }));
          return prevStack.slice(0, -1);
        });
      }
    },
    [showToast, tray]
  );

  const performRevive = useCallback(() => {
    const { nextBoard, nextTray, rescuedCount } = rescueTrayTilesToBoard(board, tray, 3);
    setBoard(nextBoard);
    setTray(nextTray);
    setUndoStack([]);
    setRevivesUsed((prev) => prev + 1);
    setHintIds([]);
    setModal(null);
    soundEngine.playCoin();
    showToast(`Rescued ${rescuedCount} tiles!`);
  }, [board, showToast, tray]);

  const handleBuyPowerUpCoins = (type: PowerUpType) => {
    const cost = POWERUP_COSTS[type];
    if (progress.coins < cost) return;
    soundEngine.playCoin();
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      hints: type === 'hint' ? prev.hints + 1 : prev.hints,
      shuffles: type === 'shuffle' ? prev.shuffles + 1 : prev.shuffles,
      undos: type === 'undo' ? prev.undos + 1 : prev.undos,
    }));
    setModal(null);
    showToast(`+1 ${type[0].toUpperCase() + type.slice(1)} purchased!`);
  };

  const handleClaimDailyReward = () => {
    if (!canClaimDailyReward(progress)) return;
    const dayIdx = getEffectiveStreakDay(progress) % 7;
    const tier = DAILY_REWARD_TIERS[dayIdx];
    soundEngine.playCoin();
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins + tier.coins,
      hints: prev.hints + (tier.hints ?? 0),
      shuffles: prev.shuffles + (tier.shuffles ?? 0),
      undos: prev.undos + (tier.undos ?? 0),
      daily: {
        streakDay: dayIdx + 1,
        lastClaimDate: getTodayKey(),
        totalClaims: prev.daily.totalClaims + 1,
      },
    }));
    showToast(`Claimed Day ${tier.day}: +${tier.coins} coins!`);
  };

  const handleClaimAchievement = (id: string) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (!ach || progress.claimedAchievements.includes(id)) return;
    soundEngine.playCoin();
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins + ach.coinReward,
      claimedAchievements: [...prev.claimedAchievements, id],
    }));
    showToast(`Achievement claimed: +${ach.coinReward} coins!`);
  };

  const handleUpdateSettings = (patch: Partial<SettingsState>) => {
    soundEngine.unlock();
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleToggleMute = () => {
    soundEngine.unlock();
    const currentlyMuted = !progress.settings.soundEnabled && !progress.settings.musicEnabled;
    handleUpdateSettings({
      soundEnabled: currentlyMuted,
      musicEnabled: currentlyMuted,
    });
  };

  const handleResetProgress = () => {
    const fresh = createDefaultProgress();
    setProgress(fresh);
    setScreen('HOME');
    setModal(null);
    showToast('Progress reset');
  };

  const hasSavedGame = Boolean(
    progress.savedGame && (progress.savedGame.board.length > 0 || progress.savedGame.tray.length > 0)
  );
  const dailyClaimable = canClaimDailyReward(progress);
  const effectiveStreakDay = getEffectiveStreakDay(progress);
  const claimableAchievements = countClaimableAchievements(progress);
  const isMuted = !progress.settings.soundEnabled && !progress.settings.musicEnabled;
  const activeCountry = getCountryByCode(progress.settings.countryCode);
  const activeIndianLang =
    activeCountry.code === 'IN'
      ? getIndianLanguageByCode(progress.settings.indianLangCode ?? 'hi')
      : undefined;
  const activeLangCode = activeIndianLang ? activeIndianLang.langCode : activeCountry.langCode;
  const activeRtl = activeIndianLang ? Boolean(activeIndianLang.rtl) : Boolean(activeCountry.rtl);
  const strings = getStrings(activeLangCode, activeIndianLang?.fallbackLang);

  useEffect(() => {
    document.documentElement.dir = activeRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = activeLangCode;
  }, [activeRtl, activeLangCode]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#0D4F43]">
      {screen === 'HOME' ? (
        <HomeScreen
          progress={progress}
          country={activeCountry}
          indianLang={activeIndianLang}
          strings={strings}
          dailyClaimable={dailyClaimable}
          claimableAchievements={claimableAchievements}
          hasSavedGame={hasSavedGame}
          onPlay={handlePlay}
          onOpenLevels={() => {
            soundEngine.unlock();
            soundEngine.playButton();
            setModal('LEVELS');
          }}
          onOpenLanguage={() => {
            soundEngine.unlock();
            soundEngine.playButton();
            setModal('LANGUAGE');
          }}
          onOpenDaily={() => {
            soundEngine.unlock();
            soundEngine.playButton();
            setModal('DAILY_REWARDS');
          }}
          onOpenAchievements={() => {
            soundEngine.unlock();
            soundEngine.playButton();
            setModal('ACHIEVEMENTS');
          }}
          onOpenSettings={() => {
            soundEngine.unlock();
            soundEngine.playButton();
            setModal('SETTINGS');
          }}
          onToggleMute={handleToggleMute}
        />
      ) : (
        <GameScreen
          level={activeLevel}
          meta={levelMeta}
          strings={strings}
          board={board}
          tray={tray}
          undoAvailable={undoStack.length > 0}
          score={progress.score}
          levelScore={levelScore}
          coins={progress.coins}
          combo={combo}
          hints={progress.hints}
          shuffles={progress.shuffles}
          undos={progress.undos}
          muted={isMuted}
          isPaused={modal !== null}
          hintIds={hintIds}
          shuffleAnimKey={shuffleAnimKey}
          lastMatchTimeRef={lastMatchTimeRef}
          onBoardStateChange={handleBoardStateChange}
          onMatchCleared={handleMatchCleared}
          onLevelComplete={handleLevelComplete}
          onGameOver={handleGameOver}
          onUsePowerUp={handleUsePowerUp}
          onRequestHint={setHintIds}
          onClearHints={() => setHintIds([])}
          onPause={() => {
            soundEngine.playButton();
            setModal('PAUSE');
          }}
          onToggleMute={handleToggleMute}
          onOpenRefill={(type) => {
            soundEngine.playButton();
            setRefillTarget(type);
            setModal('REFILL_POWERUP');
          }}
        />
      )}

      {/* Modals */}
      {modal === 'PAUSE' && (
        <PauseModal
          level={activeLevel}
          score={progress.score}
          settings={progress.settings}
          strings={strings}
          onResume={() => {
            soundEngine.playButton();
            setModal(null);
          }}
          onRestart={handleRestartLevel}
          onHome={() => {
            soundEngine.playButton();
            setModal(null);
            setScreen('HOME');
          }}
          onUpdateSettings={handleUpdateSettings}
        />
      )}

      {modal === 'LEVEL_COMPLETE' && (
        <LevelCompleteModal
          meta={levelMeta}
          levelScore={levelScore}
          totalScore={progress.score}
          bestScore={progress.bestScore}
          coinsEarned={lastLevelCoins}
          elapsedSeconds={modalElapsedSeconds}
          onNextLevel={handleNextLevel}
          onHome={() => {
            soundEngine.playButton();
            setModal(null);
            setScreen('HOME');
          }}
        />
      )}

      {modal === 'GAME_OVER' && (
        <GameOverModal
          level={activeLevel}
          score={progress.score}
          tilesRemaining={board.length + tray.filter((t) => !t.matching).length}
          revivesUsed={revivesUsed}
          coins={progress.coins}
          onReviveCoins={() => {
            if (progress.coins < 80) return;
            setProgress((prev) => ({ ...prev, coins: prev.coins - 80 }));
            performRevive();
          }}
          onRestart={handleRestartLevel}
          onHome={() => {
            soundEngine.playButton();
            setModal(null);
            setScreen('HOME');
          }}
        />
      )}

      {modal === 'DAILY_REWARDS' && (
        <DailyRewardsModal
          effectiveStreakDay={effectiveStreakDay}
          canClaim={dailyClaimable}
          onClaim={handleClaimDailyReward}
          onClose={() => {
            soundEngine.playButton();
            setModal(null);
          }}
        />
      )}

      {modal === 'ACHIEVEMENTS' && (
        <AchievementsModal
          progress={progress}
          onClaimAchievement={handleClaimAchievement}
          onClose={() => {
            soundEngine.playButton();
            setModal(null);
          }}
        />
      )}

      {modal === 'SETTINGS' && (
        <SettingsModal
          settings={progress.settings}
          country={activeCountry}
          indianLang={activeIndianLang}
          strings={strings}
          currentLevel={progress.level}
          bestScore={progress.bestScore}
          levelsCompleted={progress.totalLevelsCompleted}
          onUpdateSettings={handleUpdateSettings}
          onOpenLanguage={() => {
            soundEngine.playButton();
            setModal('LANGUAGE');
          }}
          onResetProgress={handleResetProgress}
          onClose={() => {
            soundEngine.playButton();
            setModal(null);
          }}
        />
      )}

      {modal === 'LEVELS' && (
        <LevelsModal
          currentLevel={progress.level}
          totalLevelsCompleted={progress.totalLevelsCompleted}
          strings={strings}
          onSelectLevel={(lvl) => {
            soundEngine.unlock();
            soundEngine.playButton();
            if (progress.savedGame && progress.savedGame.level === lvl && (progress.savedGame.board.length > 0 || progress.savedGame.tray.length > 0)) {
              handlePlay();
            } else {
              startNewLevel(lvl, 0);
            }
          }}
          onClose={() => {
            soundEngine.playButton();
            setModal(null);
          }}
        />
      )}

      {modal === 'LANGUAGE' && (
        <LanguageModal
          selectedCode={activeCountry.code}
          selectedIndianLangCode={progress.settings.indianLangCode}
          strings={strings}
          onSelectCountry={(c) => {
            soundEngine.unlock();
            soundEngine.playButton();
            handleUpdateSettings({
              countryCode: c.code,
              indianLangCode: c.code === 'IN' ? progress.settings.indianLangCode ?? 'hi' : undefined,
            });
            setModal(null);
            showToast(`${codeToFlag(c.code)} ${c.country} · ${c.langName}`);
          }}
          onSelectIndianLang={(lang) => {
            soundEngine.unlock();
            soundEngine.playButton();
            handleUpdateSettings({
              countryCode: 'IN',
              indianLangCode: lang.langCode,
            });
            setModal(null);
            showToast(`🇮🇳 ${lang.nativeName} · ${lang.englishName}`);
          }}
          onClose={() => {
            soundEngine.playButton();
            setModal(null);
          }}
        />
      )}

      {modal === 'REFILL_POWERUP' && (
        <RefillPowerUpModal
          type={refillTarget}
          coins={progress.coins}
          onBuyCoins={handleBuyPowerUpCoins}
          onClose={() => {
            soundEngine.playButton();
            setModal(null);
          }}
        />
      )}

      {/* Crisp non-intrusive toast notification */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-16 z-[130] -translate-x-1/2 whitespace-nowrap rounded-2xl bg-[#072E26]/95 px-4 py-2 font-display text-sm font-bold text-[#FEF3C7] shadow-xl border border-[#FBBF24]/40">
          {toast}
        </div>
      )}
    </div>
  );
}
