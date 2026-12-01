import React, { useState } from 'react';
import { LEVELS } from '../game/levels';
import { arcadeAudio } from '../utils/audio';
import { InfoModal } from './Modals';

export function HomeView({
  saveData,
  visualFilter,
  onChangeFilter,
  onStartGame,
  onOpenLevelSelect,
}) {
  const [ballBouncing, setBallBouncing] = useState(false);
  const [activeInfo, setActiveInfo] = useState(null); // 'howto' | 'fame' | null

  const completedCount = Object.values(saveData.levelStats).filter((s) => s.completed).length;
  const nextLevel = LEVELS.find((l) => l.id === saveData.unlockedLevel) || LEVELS[0];
  const isNokia = visualFilter === 'nokia';

  const handleBallClick = () => {
    arcadeAudio.playJump();
    setBallBouncing(true);
    setTimeout(() => setBallBouncing(false), 380);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-md">
      {/* Top Stats Banner & Retro Mode Switcher */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md bg-surface-container-low p-space-md rounded-3xl shadow-[0_4px_0_0_#cfdaf2]">
        {/* Stats Ticker */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm flex-1">
          <div className="flex items-center gap-space-sm bg-surface-container-lowest px-space-md py-space-sm rounded-2xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.8),0_2px_0_0_#cfdaf2]">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-[0_2px_0_0_#930017]">
              <span className="material-symbols-outlined text-[20px] icon-filled">military_tech</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Top Score</span>
              <span className="font-label-lg text-label-lg text-primary font-bold">
                {saveData.highScore.toLocaleString()} <span className="font-label-sm text-on-surface-variant">PTS</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-space-sm bg-surface-container-lowest px-space-md py-space-sm rounded-2xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.8),0_2px_0_0_#cfdaf2]">
            <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed shadow-[0_2px_0_0_#765700]">
              <span className="material-symbols-outlined text-[20px] icon-filled">donut_large</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Hoops cleared</span>
              <span className="font-label-lg text-label-lg text-tertiary font-bold">
                {saveData.totalRings.toLocaleString()} <span className="font-label-sm text-on-surface-variant">RINGS</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-space-sm bg-surface-container-lowest px-space-md py-space-sm rounded-2xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.8),0_2px_0_0_#cfdaf2]">
            <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed shadow-[0_2px_0_0_#004d6a]">
              <span className="material-symbols-outlined text-[20px] icon-filled">public</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Campaign</span>
              <span className="font-label-lg text-label-lg text-secondary font-bold">
                {completedCount} / {LEVELS.length} <span className="font-label-sm text-on-surface-variant">STAGES</span>
              </span>
            </div>
          </div>
        </div>

        {/* Graphic Engine Switcher */}
        <div className="flex items-center justify-between sm:justify-end gap-space-md bg-inverse-surface p-2 rounded-2xl text-inverse-on-surface shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-space-xs pl-2">
            <span className="material-symbols-outlined text-secondary-fixed-dim text-[20px]">phone_android</span>
            <span className="font-label-sm text-label-sm text-surface-container-highest uppercase tracking-wider">
              Graphic Engine
            </span>
          </div>
          <div className="flex items-center bg-inverse-surface/80 p-1 rounded-full gap-1">
            <button
              type="button"
              onClick={() => onChangeFilter('hd')}
              className={`px-space-md py-1 rounded-full font-label-sm text-label-sm transition-all cursor-pointer ${
                !isNokia
                  ? 'bg-secondary text-on-secondary shadow-[0_2px_0_0_#001e2c]'
                  : 'text-surface-variant hover:text-inverse-on-surface'
              }`}
            >
              Vivid HD
            </button>
            <button
              type="button"
              onClick={() => onChangeFilter('nokia')}
              className={`px-space-md py-1 rounded-full font-label-sm text-label-sm transition-all flex items-center gap-1 cursor-pointer ${
                isNokia
                  ? 'bg-[#8b956d] text-[#1c2415] font-bold shadow-[0_2px_0_0_#1c2415]'
                  : 'text-surface-variant hover:text-inverse-on-surface'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim" />
              Nokia 3310
            </button>
          </div>
        </div>
      </div>

      {/* Main Title & Stage Arena */}
      <div className="relative w-full mt-space-lg rounded-3xl overflow-hidden bg-gradient-to-b from-[#87CEEB] via-[#B0E0E6] to-[#68C360] shadow-[0_12px_32px_-8px_rgba(17,28,45,0.25)] flex flex-col items-center">
        {/* Top Decorative Sky Badges */}
        <div className="w-full flex justify-between items-start p-space-md relative z-20 pointer-events-none">
          <div className="flex items-center gap-space-xs bg-surface-container-lowest/85 backdrop-blur-md px-space-md py-1 rounded-full shadow-[0_4px_0_0_rgba(0,0,0,0.06)]">
            <span className="material-symbols-outlined text-primary text-[18px] icon-filled">favorite</span>
            <span className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Lives:</span>
            <span className="font-headline-sm text-headline-sm text-primary leading-none font-bold">3</span>
          </div>
          <div className="flex items-center gap-space-xs bg-surface-container-lowest/85 backdrop-blur-md px-space-md py-1 rounded-full shadow-[0_4px_0_0_rgba(0,0,0,0.06)]">
            <span className="material-symbols-outlined text-tertiary text-[18px]">graphic_eq</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">Retro Arcade Audio</span>
            <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
          </div>
        </div>

        {/* Stylized Clouds */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-12 left-10 w-28 h-12 bg-white/70 rounded-full" />
          <div className="absolute top-8 left-16 w-16 h-16 bg-white/70 rounded-full" />
          <div className="absolute top-20 right-16 w-36 h-14 bg-white/70 rounded-full" />
          <div className="absolute top-14 right-28 w-20 h-20 bg-white/70 rounded-full" />
        </div>

        {/* Retro Title Block */}
        <div className="relative z-20 flex flex-col items-center mt-2 px-space-md text-center select-none">
          <div className="relative">
            <h1 className="font-headline-xl text-[48px] sm:text-[68px] lg:text-[84px] leading-none tracking-tight font-extrabold text-tertiary-fixed-dim absolute top-1.5 left-1.5 opacity-95 uppercase">
              BOUNCE
            </h1>
            <h1 className="relative font-headline-xl text-[48px] sm:text-[68px] lg:text-[84px] leading-none tracking-tight font-extrabold text-primary-container drop-shadow-[0_4px_0_#930017] uppercase">
              <span className="text-white drop-shadow-[0_2px_0_#410005]">B</span>OUNCE
            </h1>
          </div>
          <div className="inline-flex items-center gap-space-xs bg-inverse-surface text-inverse-on-surface px-space-md py-1 rounded-full shadow-[0_4px_0_0_#111c2d] mt-1">
            <span className="material-symbols-outlined text-[16px] text-tertiary-fixed">stars</span>
            <span className="font-label-sm text-label-sm tracking-widest uppercase">Classic 2000 Arcade Revival</span>
            <span className="material-symbols-outlined text-[16px] text-tertiary-fixed">stars</span>
          </div>
        </div>

        {/* Center Hero Stage Display */}
        <div className="relative z-10 w-full max-w-3xl h-64 sm:h-80 flex items-end justify-center px-space-md">
          {/* Floating Collectible Gold Rings */}
          <div className="absolute top-6 left-10 sm:left-24 flex flex-col items-center animate-bounce" style={{ animationDuration: '2.5s' }}>
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-[#956e00] via-[#ffdf9f] to-[#f9bd22] p-2 flex items-center justify-center shadow-[0_6px_0_0_#5c4300,0_10px_16px_rgba(0,0,0,0.15)]">
              <div className="w-full h-full rounded-full bg-gradient-to-b from-[#87CEEB] to-[#B0E0E6] flex items-center justify-center">
                <span className="material-symbols-outlined text-white/90 text-[18px]">auto_awesome</span>
              </div>
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant font-bold mt-1 bg-white/75 px-2 py-0.5 rounded-full shadow-sm">
              +500 pts
            </span>
          </div>

          <div className="absolute top-12 right-10 sm:right-24 flex flex-col items-center animate-bounce" style={{ animationDuration: '3s' }}>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-[#956e00] via-[#ffdf9f] to-[#f9bd22] p-2 flex items-center justify-center shadow-[0_6px_0_0_#5c4300,0_10px_16px_rgba(0,0,0,0.15)]">
              <div className="w-full h-full rounded-full bg-gradient-to-b from-[#87CEEB] to-[#B0E0E6] flex items-center justify-center">
                <span className="material-symbols-outlined text-white/90 text-[16px]">donut_large</span>
              </div>
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant font-bold mt-1 bg-white/75 px-2 py-0.5 rounded-full shadow-sm">
              Golden Hoop
            </span>
          </div>

          {/* Interactive 3D Glossy Red Ball */}
          <button
            type="button"
            onClick={handleBallClick}
            aria-label="Bounce the Red Ball"
            className="relative flex flex-col items-center mb-10 cursor-pointer group select-none focus:outline-none"
          >
            <div className="absolute -top-4 w-40 h-40 rounded-full bg-primary/20 blur-xl group-hover:bg-primary/30 transition-all pointer-events-none" />
            <div
              className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-[#ff5460] via-[#e7112d] to-[#7f0012] shadow-[inset_0_8px_16px_rgba(255,255,255,0.7),inset_0_-8px_16px_rgba(0,0,0,0.5),0_12px_24px_rgba(15,23,42,0.35)] flex items-center justify-center transition-transform duration-200 ${
                ballBouncing ? '-translate-y-14 scale-x-90 scale-y-110' : 'group-hover:-translate-y-2'
              }`}
            >
              <div className="absolute top-3 left-6 w-9 h-6 rounded-full bg-white/80 -rotate-30 blur-[0.5px]" />
              <div className="absolute top-8 left-4 w-3 h-3 rounded-full bg-white/60" />
              <div className="w-10 h-10 rounded-full border-2 border-white/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-white/30 text-[20px]">sports_volleyball</span>
              </div>
            </div>
            <div
              className={`w-24 sm:w-28 h-5 bg-slate-900/30 rounded-full blur-[2px] mt-2 transition-all duration-200 ${
                ballBouncing ? 'scale-75 opacity-40' : ''
              }`}
            />
          </button>

          {/* Foreground Green Grass Edge */}
          <div className="absolute bottom-0 left-0 right-0 h-14 sm:h-16 bg-gradient-to-t from-[#3b872c] to-[#4ea839] flex items-center justify-between px-space-md border-t-4 border-[#2f6e23]">
            <div className="flex items-center gap-1 text-[#2f6e23]">
              <span className="material-symbols-outlined text-[24px]">grass</span>
              <span className="material-symbols-outlined text-[20px]">grass</span>
            </div>
            <div className="flex items-center gap-space-xs bg-[#275c1d]/40 px-space-md py-1 rounded-full">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-300 animate-ping" />
              <span className="font-label-sm text-label-sm text-white uppercase tracking-wider">
                {nextLevel.code}: {nextLevel.name}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[#2f6e23]">
              <span className="material-symbols-outlined text-[20px]">grass</span>
              <span className="material-symbols-outlined text-[24px]">grass</span>
            </div>
          </div>
        </div>

        {/* Monochrome Nokia 3310 Mode Overlay */}
        {isNokia && (
          <div className="absolute inset-0 bg-[#8b956d] z-30 flex flex-col items-center justify-between p-space-md font-mono select-none">
            <div className="w-full flex justify-between text-[#1c2415] border-b-2 border-[#1c2415] pb-1 font-bold text-sm">
              <span>BOUNCE 1.0</span>
              <span>HI: {saveData.highScore}</span>
              <span>LIVES: 3</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-[42px] font-black text-[#1c2415] tracking-widest leading-none mb-2">BOUNCE</div>
              <div className="w-20 h-20 rounded-full border-4 border-[#1c2415] bg-[#757f59] flex items-center justify-center my-4 animate-bounce">
                <div className="w-10 h-10 rounded-full border-2 border-[#1c2415]" />
              </div>
              <div className="text-[#1c2415] font-bold text-center text-sm">[ PRESS START GAME TO PLAY ]</div>
            </div>
            <div className="w-full text-center text-xs text-[#1c2415] border-t-2 border-[#1c2415] pt-1 font-bold">
              NOKIA RETRO MATRIX 84x48 DISPLAY EMULATOR
            </div>
          </div>
        )}
      </div>

      {/* Arcade Action Pad / Launchpad */}
      <div className="w-full mt-space-lg grid grid-cols-1 lg:grid-cols-12 gap-space-md items-start">
        <div className="lg:col-span-7 flex flex-col gap-space-md">
          {/* Big Tactile Play Button */}
          <button
            type="button"
            onClick={() => onStartGame(nextLevel.id)}
            className="group relative w-full bg-gradient-to-b from-[#22c55e] to-[#15803d] hover:from-[#4ade80] hover:to-[#16a34a] text-white p-space-lg rounded-3xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.45),0_8px_0_0_#14532d,0_16px_24px_rgba(20,83,45,0.35)] active:translate-y-1 active:shadow-[inset_0_2px_0_0_rgba(255,255,255,0.45),0_2px_0_0_#14532d] transition-all flex items-center justify-between overflow-hidden cursor-pointer"
          >
            <div className="flex items-center gap-space-md z-10">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-[inset_0_2px_0_0_rgba(255,255,255,0.6)] group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[40px] text-white icon-filled">play_arrow</span>
              </div>
              <div className="flex flex-col text-left">
                <span className="font-headline-sm text-headline-sm text-yellow-200 tracking-wider uppercase drop-shadow-[0_2px_0_#14532d] font-bold">
                  Ready to roll?
                </span>
                <span className="font-headline-lg text-headline-lg text-white font-extrabold tracking-tight drop-shadow-[0_3px_0_#14532d]">
                  START GAME
                </span>
                <span className="font-body-sm text-body-sm text-green-100 hidden sm:inline">
                  Play {nextLevel.code}: {nextLevel.name}
                </span>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-1 bg-[#14532d]/40 px-space-md py-space-sm rounded-full z-10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]">
              <span className="font-label-md text-label-md text-yellow-300 font-bold uppercase tracking-wider">Fast Start</span>
              <span className="material-symbols-outlined text-[18px] text-yellow-300">bolt</span>
            </div>
          </button>

          {/* Secondary Arcade Tier Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
            <button
              type="button"
              onClick={onOpenLevelSelect}
              className="bg-surface-container-low hover:bg-surface-container text-on-surface p-space-md rounded-2xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.7),0_4px_0_0_#cfdaf2] active:translate-y-0.5 active:shadow-[0_1px_0_0_#cfdaf2] transition-all flex flex-col items-center text-center gap-space-xs group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px] icon-filled">grid_view</span>
              </div>
              <span className="font-headline-sm text-[16px] font-bold">Level Select</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{LEVELS.length} Playable Stages</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveInfo('howto')}
              className="bg-surface-container-low hover:bg-surface-container text-on-surface p-space-md rounded-2xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.7),0_4px_0_0_#cfdaf2] active:translate-y-0.5 active:shadow-[0_1px_0_0_#cfdaf2] transition-all flex flex-col items-center text-center gap-space-xs group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px] icon-filled">help</span>
              </div>
              <span className="font-headline-sm text-[16px] font-bold">How to Play</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Rings, Spikes &amp; Springs</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveInfo('fame')}
              className="bg-surface-container-low hover:bg-surface-container text-on-surface p-space-md rounded-2xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.7),0_4px_0_0_#cfdaf2] active:translate-y-0.5 active:shadow-[0_1px_0_0_#cfdaf2] transition-all flex flex-col items-center text-center gap-space-xs group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px] icon-filled">emoji_events</span>
              </div>
              <span className="font-headline-sm text-[16px] font-bold">Hall of Fame</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Your Best Records</span>
            </button>
          </div>
        </div>

        {/* Classic Nokia 3310 Keypad Tribute Box */}
        <div className="lg:col-span-5 bg-surface-container p-space-md rounded-3xl shadow-[inset_0_2px_0_0_rgba(255,255,255,0.8),0_4px_0_0_#cfdaf2] flex flex-col gap-space-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[20px]">dialpad</span>
              <span className="font-headline-sm text-[16px] font-bold text-on-surface">Tactile Controls</span>
            </div>
            <span className="font-label-sm text-label-sm bg-surface-container-highest px-2.5 py-0.5 rounded-full text-on-surface-variant">
              Desktop &amp; Touch
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-3 rounded-2xl shadow-inner">
            <div className="flex flex-col items-center justify-center bg-surface-container-lowest py-2.5 rounded-xl shadow-sm text-on-surface">
              <span className="font-headline-sm text-[14px] text-primary font-bold">SPACE / ↑</span>
              <span className="font-label-sm text-[10px] text-on-surface-variant">JUMP</span>
            </div>
            <div className="flex flex-col items-center justify-center bg-surface-container-lowest py-2.5 rounded-xl shadow-sm text-on-surface">
              <span className="font-headline-sm text-[14px] font-bold">← / A</span>
              <span className="font-label-sm text-[10px] text-on-surface-variant">LEFT</span>
            </div>
            <div className="flex flex-col items-center justify-center bg-surface-container-lowest py-2.5 rounded-xl shadow-sm text-on-surface">
              <span className="font-headline-sm text-[14px] font-bold">→ / D</span>
              <span className="font-label-sm text-[10px] text-on-surface-variant">RIGHT</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm px-1">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">touch_app</span>
              <span>Hold on-screen buttons for continuous movement</span>
            </div>
            <span className="font-label-sm text-[11px] text-primary font-bold">ESC: PAUSE</span>
          </div>
        </div>
      </div>

      {/* Info Modals */}
      {activeInfo === 'howto' && (
        <InfoModal title="How to Play" icon="help" onClose={() => setActiveInfo(null)}>
          <ul className="space-y-3 font-body-md text-body-md text-on-surface-variant">
            <li className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-tertiary-container icon-filled">donut_large</span>
              <span>
                <strong className="text-on-surface">Collect Golden Rings:</strong> Roll and jump through every golden hoop in the stage to unlock the checkered Exit Gate.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-primary icon-filled">warning</span>
              <span>
                <strong className="text-on-surface">Avoid Spikes &amp; Patrols:</strong> Steel spikes, spiky patrol spheres, and bottomless pits pop your ball and cost 1 life.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary icon-filled">flag</span>
              <span>
                <strong className="text-on-surface">Checkpoints &amp; Trampolines:</strong> Touch checkered flags to save your respawn point, and bounce on red pads to reach high ledges.
              </span>
            </li>
          </ul>
        </InfoModal>
      )}

      {activeInfo === 'fame' && (
        <InfoModal title="Hall of Fame" icon="emoji_events" onClose={() => setActiveInfo(null)}>
          <div className="space-y-3">
            <div className="bg-surface-container-low p-4 rounded-2xl flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">ALL-TIME HIGH SCORE</span>
              <span className="font-headline-sm text-headline-sm text-primary font-bold">
                {saveData.highScore.toLocaleString()} PTS
              </span>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {LEVELS.map((lvl) => {
                const stat = saveData.levelStats[lvl.id];
                return (
                  <div
                    key={lvl.id}
                    className="flex items-center justify-between bg-surface-container-low px-4 py-2.5 rounded-xl"
                  >
                    <div>
                      <div className="font-label-md text-label-md text-on-surface font-bold">
                        {lvl.code} — {lvl.name}
                      </div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">
                        {stat?.completed ? `Best: ${stat.bestScore.toLocaleString()} pts` : 'Not cleared yet'}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-tertiary-fixed-dim">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          className={`material-symbols-outlined text-[18px] ${
                            (stat?.stars || 0) >= n ? 'icon-filled text-tertiary-fixed-dim' : 'text-surface-dim'
                          }`}
                        >
                          star
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </InfoModal>
      )}
    </div>
  );
}
