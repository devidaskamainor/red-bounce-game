import React, { useEffect, useState, useCallback } from 'react';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { GameplayView } from './components/GameplayView';
import { LevelSelectView } from './components/LevelSelectView';
import { SettingsView } from './components/SettingsView';
import { LEVELS } from './game/levels';
import { arcadeAudio } from './utils/audio';
import {
  clearGameProgress,
  DEFAULT_SETTINGS,
  loadSaveData,
  loadSettings,
  saveGameProgress,
  saveSettings,
} from './utils/storage';

export function App() {
  const [saveData, setSaveData] = useState(() => loadSaveData());
  const [settings, setSettings] = useState(() => loadSettings());
  const [activeScreen, setActiveScreen] = useState('home');
  const [currentLevelId, setCurrentLevelId] = useState(() =>
    Math.min(loadSaveData().unlockedLevel || 1, LEVELS.length)
  );

  // Sync audio synthesizer with settings
  useEffect(() => {
    arcadeAudio.configure(settings);
    saveSettings(settings);
  }, [settings]);

  const handleUpdateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetDefaults = useCallback(() => {
    arcadeAudio.playClick();
    setSettings({ ...DEFAULT_SETTINGS });
  }, []);

  const handleResetProgress = useCallback(() => {
    arcadeAudio.playPop();
    const reset = clearGameProgress();
    setSaveData(reset);
    setCurrentLevelId(1);
  }, []);

  const handleStartLevel = useCallback((levelId) => {
    arcadeAudio.playClick();
    setCurrentLevelId(levelId);
    setActiveScreen('gameplay');
  }, []);

  const handleLevelComplete = useCallback((levelId, result) => {
    setSaveData((prev) => {
      const prevStat = prev.levelStats[levelId] || { completed: false, bestScore: 0, bestTime: null, stars: 0 };
      const nextStat = {
        completed: true,
        bestScore: Math.max(prevStat.bestScore || 0, result.score),
        bestTime:
          prevStat.bestTime === null
            ? result.elapsed
            : Math.min(prevStat.bestTime, result.elapsed),
        stars: Math.max(prevStat.stars || 0, result.stars),
      };
      const nextUnlocked = Math.min(
        LEVELS.length,
        Math.max(prev.unlockedLevel || 1, levelId + 1)
      );
      const nextData = {
        ...prev,
        unlockedLevel: nextUnlocked,
        highScore: Math.max(prev.highScore || 0, result.score),
        totalRings: (prev.totalRings || 0) + result.rings,
        levelStats: {
          ...prev.levelStats,
          [levelId]: nextStat,
        },
      };
      saveGameProgress(nextData);
      return nextData;
    });
  }, []);

  const handleNavigate = useCallback((screen) => {
    arcadeAudio.playClick();
    setActiveScreen(screen);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Header
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        highScore={saveData.highScore}
        sfxEnabled={settings.sfxEnabled}
        musicEnabled={settings.musicEnabled}
        onToggleSfx={() => handleUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
        onToggleMusic={() => handleUpdateSettings({ musicEnabled: !settings.musicEnabled })}
      />

      <main className="flex-1 w-full pt-16 md:pt-20">
        {activeScreen === 'home' && (
          <HomeView
            saveData={saveData}
            visualFilter={settings.visualFilter}
            onChangeFilter={(visualFilter) => handleUpdateSettings({ visualFilter })}
            onStartGame={handleStartLevel}
            onOpenLevelSelect={() => handleNavigate('levels')}
          />
        )}

        {activeScreen === 'gameplay' && (
          <GameplayView
            levelId={currentLevelId}
            settings={settings}
            saveData={saveData}
            onLevelComplete={handleLevelComplete}
            onNextLevel={handleStartLevel}
            onOpenLevelSelect={() => handleNavigate('levels')}
            onOpenSettings={() => handleNavigate('settings')}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {activeScreen === 'levels' && (
          <LevelSelectView
            saveData={saveData}
            onSelectStage={handleStartLevel}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {activeScreen === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetDefaults={handleResetDefaults}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <footer className="w-full bg-surface-container-low py-space-lg mt-space-xl">
        <div className="max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex flex-col md:flex-row items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-sm">
            <span className="font-headline-sm text-headline-sm text-primary font-extrabold">BOUNCE</span>
            <span className="font-label-md text-label-md text-on-surface-variant">Tactile Classic Edition</span>
          </div>
          <div className="flex items-center gap-space-lg">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-tertiary-container text-[18px]">donut_large</span>
              <span className="font-label-md text-label-md text-on-surface">
                RINGS COLLECTED: <strong className="text-tertiary">{saveData.totalRings.toLocaleString()}</strong>
              </span>
            </div>
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[18px]">sports_volleyball</span>
              <span className="font-label-md text-label-md text-on-surface">
                STAGES UNLOCKED: <strong className="text-primary">{saveData.unlockedLevel} / {LEVELS.length}</strong>
              </span>
            </div>
          </div>
          <div className="text-center md:text-right text-on-surface-variant font-body-sm text-body-sm">
            Classic Bounce Remastered • Retro Kinetic Arcade
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
